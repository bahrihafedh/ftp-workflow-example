using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using B2BMarketplace.Infrastructure.Data;

namespace B2BMarketplace.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CategoriesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult> GetCategories()
    {
        var categories = await _context.Categories
            .Where(c => c.ParentCategoryId == null)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Description,
                c.IconUrl,
                SubCategories = c.SubCategories.Select(sc => new
                {
                    sc.Id,
                    sc.Name,
                    sc.Description,
                    sc.IconUrl
                }).ToList()
            })
            .ToListAsync();

        return Ok(categories);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult> GetCategory(int id)
    {
        var category = await _context.Categories
            .Where(c => c.Id == id)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Description,
                c.IconUrl,
                c.ParentCategoryId,
                ParentCategoryName = c.ParentCategory != null ? c.ParentCategory.Name : null,
                SubCategories = c.SubCategories.Select(sc => new
                {
                    sc.Id,
                    sc.Name,
                    sc.Description,
                    sc.IconUrl
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (category == null)
            return NotFound();

        return Ok(category);
    }
}
