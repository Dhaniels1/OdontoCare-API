using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace OdontoCare.API.OpenApi;

// Ajusta o contrato OpenAPI para o Swagger UI mostrar o botão "Authorize".
// Com ele dá para colar o token JWT uma vez e testar as rotas protegidas.
internal sealed class BearerSecurityTransformer : IOpenApiDocumentTransformer
{
    public Task TransformAsync(OpenApiDocument document, OpenApiDocumentTransformerContext context, CancellationToken cancellationToken)
    {
        document.Info = new OpenApiInfo
        {
            Title = "OdontoCare API",
            Version = "v1",
            Description = "API REST do OdontoCare. Para rotas protegidas: faça POST em /api/auth/login, copie o token da resposta e cole no botão Authorize."
        };

        // Declara o esquema de segurança: HTTP Bearer com token JWT.
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
        {
            ["Bearer"] = new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT",
                Description = "Cole só o token (sem a palavra Bearer)."
            }
        };

        // Exige o esquema em todas as rotas do contrato (o login continua público na API; aqui é só a tela).
        document.Security =
        [
            new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference("Bearer", document)] = []
            }
        ];

        return Task.CompletedTask;
    }
}
