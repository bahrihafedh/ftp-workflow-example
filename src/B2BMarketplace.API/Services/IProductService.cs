using B2BMarketplace.API.DTOs;

namespace B2BMarketplace.API.Services;

public interface IProductService
{
    Task<ProductDto> GetProductByIdAsync(int id);
    Task<(List<ProductDto> Products, int TotalCount)> SearchProductsAsync(ProductSearchDto searchDto);
    Task<ProductDto> CreateProductAsync(CreateProductDto createDto, int companyId);
    Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto updateDto, int companyId);
    Task DeleteProductAsync(int id, int companyId);
    Task<List<ProductDto>> GetCompanyProductsAsync(int companyId);
}
