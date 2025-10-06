using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using B2BMarketplace.API.DTOs;
using B2BMarketplace.Core.Entities;
using B2BMarketplace.Infrastructure.Data;

namespace B2BMarketplace.API.Services;

public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto registerDto)
    {
        // Check if user already exists
        if (await _context.Users.AnyAsync(u => u.Email == registerDto.Email))
        {
            throw new Exception("User with this email already exists");
        }

        // Parse role
        if (!Enum.TryParse<UserRole>(registerDto.Role, out var userRole))
        {
            userRole = UserRole.Buyer;
        }

        // Create user
        var user = new User
        {
            Email = registerDto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
            FirstName = registerDto.FirstName,
            LastName = registerDto.LastName,
            PhoneNumber = registerDto.PhoneNumber,
            Role = userRole,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        // If supplier, create company
        if (userRole == UserRole.Supplier && registerDto.Company != null)
        {
            var company = new Company
            {
                Name = registerDto.Company.Name,
                Description = registerDto.Company.Description,
                Address = registerDto.Company.Address,
                City = registerDto.Company.City,
                Country = registerDto.Company.Country,
                PhoneNumber = registerDto.Company.PhoneNumber,
                Email = registerDto.Company.Email,
                Type = Enum.Parse<CompanyType>(registerDto.Company.Type),
                CreatedAt = DateTime.UtcNow,
                IsVerified = false
            };

            _context.Companies.Add(company);
            await _context.SaveChangesAsync();

            user.CompanyId = company.Id;
        }

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Load company for response
        await _context.Entry(user).Reference(u => u.Company).LoadAsync();

        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            Token = token,
            User = MapToUserDto(user)
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto loginDto)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Email == loginDto.Email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
        {
            throw new Exception("Invalid email or password");
        }

        if (!user.IsActive)
        {
            throw new Exception("User account is disabled");
        }

        user.LastLoginAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            Token = token,
            User = MapToUserDto(user)
        };
    }

    private string GenerateJwtToken(User user)
    {
        var key = _configuration["Jwt:Key"] ?? "YourSuperSecretKeyThatIsAtLeast32CharactersLong!";
        var issuer = _configuration["Jwt:Issuer"] ?? "B2BMarketplace";
        var expiryInDays = int.Parse(_configuration["Jwt:ExpiryInDays"] ?? "30");

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim("CompanyId", user.CompanyId?.ToString() ?? "")
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: issuer,
            claims: claims,
            expires: DateTime.Now.AddDays(expiryInDays),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private UserDto MapToUserDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role.ToString(),
            Company = user.Company != null ? new CompanyDto
            {
                Id = user.Company.Id,
                Name = user.Company.Name,
                Description = user.Company.Description,
                LogoUrl = user.Company.LogoUrl,
                IsVerified = user.Company.IsVerified
            } : null
        };
    }
}
