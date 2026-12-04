using Microsoft.AspNetCore.Mvc.Infrastructure;
using OdontoCare.API.Extensions;
using OdontoCare.API.Middleware;
using OdontoCare.API.Results;
using OdontoCare.Application.Common.Models;

var builder = WebApplication.CreateBuilder(args);
// Se a validação do que chegou falha (campo obrigatório vazio, JSON ruim), o ASP.NET já responde 400 sozinho.
// Aqui eu troco o corpo desse 400 pelo molde ResultWrapper.
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        // Junta as mensagens de erro de cada campo, sem repetir.
        var erros = context.ModelState.Values.SelectMany(v => v.Errors)
            .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "Campo inválido." : e.ErrorMessage)
            .Distinct().ToArray();
        // Devolve HTTP 400 com ResultWrapper.ValidationError (success false e as mensagens em errors).
        return new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(ResultWrapper<object>.ValidationError(erros));
    };
});
// Mesma ideia para erros do MVC antes de chegar no controller (404, 405, 415...): essa classe coloca eles no molde.
builder.Services.AddSingleton<IClientErrorFactory, ResultWrapperClientErrorFactory>();
builder.Services.AddOpenApi(options => options.AddDocumentTransformer<OdontoCare.API.OpenApi.BearerSecurityTransformer>());
// Registra o resto da aplicação (JWT, limite de login e demais serviços). Fica em OdontoCare.API/Extensions.
builder.Services.AddOdontoCare(builder.Configuration);

var app = builder.Build();
// O ExceptionMiddleware vem primeiro no pipeline para pegar qualquer exceção das etapas seguintes (vira 409 ou 500).
app.UseMiddleware<ExceptionMiddleware>();
// Erros que saem sem corpo (ex.: 404 de rota que não existe, 403) nas rotas /api ganham o molde ResultWrapper.
app.UseStatusCodePages(async context =>
{
    var response = context.HttpContext.Response;
    // Não mexe se a resposta já começou a ser enviada ou se a rota não é da API.
    if (response.HasStarted || !context.HttpContext.Request.Path.StartsWithSegments("/api")) return;
    // Escolhe a mensagem pelo código: 404, 403, e qualquer outro cai em "Requisição inválida."
    var mensagem = response.StatusCode switch
    {
        StatusCodes.Status404NotFound => "Recurso não encontrado.",
        StatusCodes.Status403Forbidden => "Você não tem permissão para esta operação.",
        _ => "Requisição inválida."
    };
    // Escreve o JSON no molde ResultWrapper (success false e a mensagem).
    await response.WriteAsJsonAsync(ResultWrapper<object>.Failure(mensagem));
});
// A documentação OpenAPI só aparece em ambiente de desenvolvimento.
if (app.Environment.IsDevelopment()) app.MapOpenApi(); // /openapi/v1.json
// Swagger UI: tela visual para testar a API, em /swagger. Lê o contrato acima e também só aparece em Development.
if (app.Environment.IsDevelopment())
    app.UseSwaggerUI(opcoes =>
    {
        opcoes.SwaggerEndpoint("/openapi/v1.json", "OdontoCare API v1");
        opcoes.DocumentTitle = "OdontoCare API - Swagger";
    });
app.UseHttpsRedirection();
// Ordem importa: primeiro o limite de tentativas, depois autenticação (quem é você, pelo token) e só depois autorização (o que você pode fazer).
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
// Liga as rotas dos controllers.
app.MapControllers();
app.Run();
