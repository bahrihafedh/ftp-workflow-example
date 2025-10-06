using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using B2BMarketplace.API.DTOs;
using B2BMarketplace.API.Services;

namespace B2BMarketplace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProductDto>> GetProduct(int id)
    {
        try
        {
            var product = await _productService.GetProductByIdAsync(id);
            return Ok(product);
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpPost("search")]
    public async Task<ActionResult> SearchProducts(ProductSearchDto searchDto)
    {
        var (products, totalCount) = await _productService.SearchProductsAsync(searchDto);
        return Ok(new
        {
            products,
            totalCount,
            page = searchDto.Page,
            pageSize = searchDto.PageSize,
            totalPages = (int)Math.Ceiling(totalCount / (double)searchDto.PageSize)
        });
    }

    [Authorize(Roles = "Supplier")]
    [HttpPost]
    public async Task<ActionResult<ProductDto>> CreateProduct(CreateProductDto createDto)
    {
        try
        {
            var companyId = int.Parse(User.FindFirst("CompanyId")?.Value ?? "0");
            if (companyId == 0)
                return BadRequest(new { message = "Company not found" });

            var product = await _productService.CreateProductAsync(createDto, companyId);
            return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Supplier")]
    [HttpPut("{id}")]
    public async Task<ActionResult<ProductDto>> UpdateProduct(int id, UpdateProductDto updateDto)
    {
        try
        {
            var companyId = int.Parse(User.FindFirst("CompanyId")?.Value ?? "0");
            var product = await _productService.UpdateProductAsync(id, updateDto, companyId);
            return Ok(product);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Supplier")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        try
        {
            var companyId = int.Parse(User.FindFirst("CompanyId")?.Value ?? "0");
            await _productService.DeleteProductAsync(id, companyId);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Supplier")]
    [HttpGet("my-products")]
    public async Task<ActionResult<List<ProductDto>>> GetMyProducts()
    {
        var companyId = int.Parse(User.FindFirst("CompanyId")?.Value ?? "0");
        var products = await _productService.GetCompanyProductsAsync(companyId);
        return Ok(products);
    }
}
