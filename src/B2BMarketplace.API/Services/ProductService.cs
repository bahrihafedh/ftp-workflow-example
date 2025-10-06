using Microsoft.EntityFrameworkCore;
using B2BMarketplace.API.DTOs;
using B2BMarketplace.Core.Entities;
using B2BMarketplace.Infrastructure.Data;

namespace B2BMarketplace.API.Services;

public class ProductService : IProductService
{
    private readonly ApplicationDbContext _context;

    public ProductService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ProductDto> GetProductByIdAsync(int id)
    {
        var product = await _context.Products
            .Include(p => p.Company)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.Reviews)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
            throw new Exception("Product not found");

        return MapToProductDto(product);
    }

    public async Task<(List<ProductDto> Products, int TotalCount)> SearchProductsAsync(ProductSearchDto searchDto)
    {
        var query = _context.Products
            .Include(p => p.Company)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.Reviews)
            .Where(p => p.IsActive);

        if (!string.IsNullOrEmpty(searchDto.SearchTerm))
        {
            query = query.Where(p => p.Name.Contains(searchDto.SearchTerm) ||
                                    p.Description.Contains(searchDto.SearchTerm));
        }

        if (searchDto.CategoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == searchDto.CategoryId.Value);
        }

        if (searchDto.MinPrice.HasValue)
        {
            query = query.Where(p => p.Price >= searchDto.MinPrice.Value);
        }

        if (searchDto.MaxPrice.HasValue)
        {
            query = query.Where(p => p.Price <= searchDto.MaxPrice.Value);
        }

        var totalCount = await query.CountAsync();

        var products = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((searchDto.Page - 1) * searchDto.PageSize)
            .Take(searchDto.PageSize)
            .ToListAsync();

        return (products.Select(MapToProductDto).ToList(), totalCount);
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductDto createDto, int companyId)
    {
        var product = new Product
        {
            Name = createDto.Name,
            Description = createDto.Description,
            SKU = createDto.SKU,
            Price = createDto.Price,
            MinimumOrderQuantity = createDto.MinimumOrderQuantity,
            StockQuantity = createDto.StockQuantity,
            Unit = createDto.Unit,
            ImageUrl = createDto.ImageUrl,
            CategoryId = createDto.CategoryId,
            CompanyId = companyId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return await GetProductByIdAsync(product.Id);
    }

    public async Task<ProductDto> UpdateProductAsync(int id, UpdateProductDto updateDto, int companyId)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);

        if (product == null)
            throw new Exception("Product not found or unauthorized");

        if (updateDto.Name != null) product.Name = updateDto.Name;
        if (updateDto.Description != null) product.Description = updateDto.Description;
        if (updateDto.Price.HasValue) product.Price = updateDto.Price.Value;
        if (updateDto.MinimumOrderQuantity.HasValue) product.MinimumOrderQuantity = updateDto.MinimumOrderQuantity.Value;
        if (updateDto.StockQuantity.HasValue) product.StockQuantity = updateDto.StockQuantity.Value;
        if (updateDto.Unit != null) product.Unit = updateDto.Unit;
        if (updateDto.ImageUrl != null) product.ImageUrl = updateDto.ImageUrl;
        if (updateDto.CategoryId.HasValue) product.CategoryId = updateDto.CategoryId.Value;
        if (updateDto.IsActive.HasValue) product.IsActive = updateDto.IsActive.Value;

        product.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetProductByIdAsync(product.Id);
    }

    public async Task DeleteProductAsync(int id, int companyId)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);

        if (product == null)
            throw new Exception("Product not found or unauthorized");

        product.IsActive = false;
        await _context.SaveChangesAsync();
    }

    public async Task<List<ProductDto>> GetCompanyProductsAsync(int companyId)
    {
        var products = await _context.Products
            .Include(p => p.Company)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.Reviews)
            .Where(p => p.CompanyId == companyId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return products.Select(MapToProductDto).ToList();
    }

    private ProductDto MapToProductDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            SKU = product.SKU,
            Price = product.Price,
            MinimumOrderQuantity = product.MinimumOrderQuantity,
            StockQuantity = product.StockQuantity,
            Unit = product.Unit,
            ImageUrl = product.ImageUrl,
            CategoryId = product.CategoryId,
            CategoryName = product.Category?.Name ?? "",
            Company = new CompanyDto
            {
                Id = product.Company.Id,
                Name = product.Company.Name,
                Description = product.Company.Description,
                LogoUrl = product.Company.LogoUrl,
                IsVerified = product.Company.IsVerified
            },
            Images = product.Images.OrderBy(i => i.DisplayOrder).Select(i => i.ImageUrl).ToList(),
            AverageRating = product.Reviews.Any() ? product.Reviews.Average(r => r.Rating) : 0,
            ReviewCount = product.Reviews.Count
        };
    }
}
