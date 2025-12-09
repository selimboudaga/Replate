using FoodFinderAPI.Dtos;
using FoodFinderAPI.Models;
using FoodFinderAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FoodFinderAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly FoodfinderApiContext _context;
        private readonly IJwtService _jwtService;

        public AuthController(FoodfinderApiContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(dto.Email))
                return BadRequest("Email is required");

            if (string.IsNullOrWhiteSpace(dto.FullName))
                return BadRequest("Full name is required");

            if (string.IsNullOrWhiteSpace(dto.Password1) || string.IsNullOrWhiteSpace(dto.Password2))
                return BadRequest("Password is required");

            // Check if passwords match
            if (dto.Password1 != dto.Password2)
                return BadRequest("Passwords do not match");

            // Check password strength (optional but recommended)
            if (dto.Password1.Length < 6)
                return BadRequest("Password must be at least 6 characters long");


            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return BadRequest("User with this email already exists");

            if (dto.Password1 != dto.Password2)
            {
                return BadRequest("Passwords do not match");
            }

            // Hash the password (use a proper library like BCrypt in production)
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password1);

            var user = new User
            {
                Email = dto.Email,
                PasswordHash = passwordHash,
                Name = dto.FullName,
                Phone = null,
                City = null,
                Role = "User",
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = _jwtService.GenerateToken(user);

            return Ok(new AuthResponseDto
            {
                Token = token,
                User = new UserDto
                {
                    Id = user.Id,
                    Email = user.Email,
                    Name = user.Name,
                    Phone = user.Phone,
                    City = user.City,
                    Role = user.Role,
                    CreatedAt = user.CreatedAt
                }
            });
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null)
                return Unauthorized("Invalid email or password");

            // Verify password (use BCrypt in production)
            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Unauthorized("Invalid email or password");

            var token = _jwtService.GenerateToken(user);

            return Ok(new AuthResponseDto
            {
                Token = token,
                User = new UserDto
                {
                    Id = user.Id,
                    Email = user.Email,
                    Name = user.Name,
                    Phone = user.Phone,
                    City = user.City,
                    Role = user.Role,
                    CreatedAt = user.CreatedAt
                }
            });
        }

        // GET: api/auth/me
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> GetMe()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
                return Unauthorized("Token missing user ID");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == uint.Parse(userId));

            if (user == null)
                return NotFound("User not found");

            return Ok(new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                Phone = user.Phone,
                City = user.City,
                Role = user.Role,
                CreatedAt = user.CreatedAt
            });
        }

        [HttpPut("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> UpdateMe(UpdateUserDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
                return Unauthorized("Token missing user ID");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == uint.Parse(userId));

            if (user == null)
                return NotFound("User not found");

            // Update fields
            if (!string.IsNullOrWhiteSpace(dto.Name))
                user.Name = dto.Name;

            if (!string.IsNullOrWhiteSpace(dto.Phone))
                user.Phone = dto.Phone;

            if (!string.IsNullOrWhiteSpace(dto.City))
                user.City = dto.City;

            await _context.SaveChangesAsync();

            return Ok(new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                Phone = user.Phone,
                City = user.City,
                Role = user.Role,
                CreatedAt = user.CreatedAt
            });
        }

        // POST: api/auth/complete-profile
        [HttpPost("complete-profile")]
        [Authorize]
        public async Task<ActionResult<UserDto>> CompleteProfile(CompleteProfileDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
                return Unauthorized("Token missing user ID");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == uint.Parse(userId));

            if (user == null)
                return NotFound("User not found");

            if (string.IsNullOrWhiteSpace(dto.Phone))
                return BadRequest("Phone is required");

            if (string.IsNullOrWhiteSpace(dto.City))
                return BadRequest("City is required");

            if (dto.Role != "User" && dto.Role != "Provider")
                return BadRequest("Role must be 'User' or 'Provider'");

            // Update user profile
            user.Phone = dto.Phone;
            user.City = dto.City;
            user.Role = dto.Role;

            await _context.SaveChangesAsync();

            return Ok(new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                Phone = user.Phone,
                City = user.City,
                Role = user.Role,
                CreatedAt = user.CreatedAt
            });
        }

    }
}