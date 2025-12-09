using FoodFinderAPI.Dtos;
using FoodFinderAPI.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace FoodFinderAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FoodPostsController : ControllerBase
    {
        private readonly FoodfinderApiContext _context;

        public FoodPostsController(FoodfinderApiContext context)
        {
            _context = context;
        }


        // GET: api/FoodPosts
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FoodPostDto>>> GetFoodPosts(
            [FromQuery] string? search,
            [FromQuery] string? location,
            [FromQuery] uint? foodType,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice
        )
        {
            var query = _context.FoodPosts
                .Include(f => f.Provider)
                .Include(f => f.FoodType)
                .AsQueryable();

            // --------------------
            // APPLY FILTERS
            // --------------------

            // Search by title / provider / description
            if (!string.IsNullOrWhiteSpace(search))
            {
                string s = search.ToLower();
                query = query.Where(f =>
                    f.Title.ToLower().Contains(s) ||
                    f.Description.ToLower().Contains(s) ||
                    f.Provider.Name.ToLower().Contains(s)
                );
            }

            // Filter by location
            if (!string.IsNullOrWhiteSpace(location))
            {
                string loc = location.ToLower();
                query = query.Where(f => f.PickupLocation.ToLower().Contains(loc));
            }

            // Filter by food type
            if (foodType.HasValue)
            {
                query = query.Where(f => f.FoodTypeId == foodType.Value);
            }

            // Min price
            if (minPrice.HasValue)
            {
                query = query.Where(f => f.Price >= minPrice.Value);
            }

            // Max price
            if (maxPrice.HasValue)
            {
                query = query.Where(f => f.Price <= maxPrice.Value);
            };

            
            var result = await query.Select(f => new FoodPostDto
            {
                Id = f.Id,
                Title = f.Title,
                Description = f.Description,
                FoodTypeId = f.FoodTypeId,
                FoodTypeName = f.FoodType != null ? f.FoodType.Name : "Unknown",
                Price = f.Price,
                ImageUrl = f.ImageUrl,
                IsAvailable = f.IsAvailable,
                CreatedAt = f.CreatedAt,
                ExpiryTime = f.ExpiryTime,
                PickupLocation = f.PickupLocation,
                ProviderId = f.ProviderId,
                ProviderName = f.Provider.Name,
                ProviderPhone = f.Provider.Phone,
                Quantity = f.Quantity,
                QuantityReserved = f.QuantityReserved
            }).ToListAsync();

            return Ok(result);
        }



        // GET: api/FoodPosts/5
        [HttpGet("{id}")]
        public async Task<ActionResult<FoodPostDto>> GetFoodPost(uint id)
        {
            var foodPost = await _context.FoodPosts
                .Include(f => f.Provider)     // <-- ADD THIS
                .Where(f => f.Id == id)
                .Select(f => new FoodPostDto
                {
                    Id = f.Id,
                    Title = f.Title,
                    Description = f.Description,
                    FoodTypeId = f.FoodTypeId,
                    Price = f.Price,
                    ImageUrl = f.ImageUrl,
                    IsAvailable = f.IsAvailable,
                    CreatedAt = f.CreatedAt,
                    ExpiryTime = f.ExpiryTime,
                    PickupLocation = f.PickupLocation,
                    ProviderId = f.ProviderId,
                    ProviderName = f.Provider.Name,
                    ProviderPhone = f.Provider.Phone,
                    Quantity = f.Quantity,
                    QuantityReserved = f.QuantityReserved
                })
                .FirstOrDefaultAsync();

            if (foodPost == null)
                return NotFound();

            return foodPost;
        }


        // PUT: api/FoodPosts/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutFoodPost(uint id, UpdateFoodPostDto dto)
        {
            var foodPost = await _context.FoodPosts.FindAsync(id);
            if (foodPost == null)
                return NotFound();

            // Update only provided fields
            if (dto.Title != null) foodPost.Title = dto.Title;
            if (dto.Description != null) foodPost.Description = dto.Description;
            if (dto.FoodTypeId.HasValue) foodPost.FoodTypeId = dto.FoodTypeId.Value;
            if (dto.Price.HasValue) foodPost.Price = dto.Price.Value;
            if (dto.ImageUrl != null) foodPost.ImageUrl = dto.ImageUrl;
            if (dto.IsAvailable.HasValue) foodPost.IsAvailable = dto.IsAvailable;
            if (dto.ExpiryTime.HasValue) foodPost.ExpiryTime = dto.ExpiryTime.Value;
            if (dto.PickupLocation != null) foodPost.PickupLocation = dto.PickupLocation;
            foodPost.Quantity = dto.Quantity;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // POST: api/FoodPosts
        [HttpPost]
        public async Task<ActionResult<FoodPostDto>> PostFoodPost(
        CreateFoodPostDto dto, [FromQuery] uint providerId)
        {
            // Validate provider exists
            if (!await _context.Users.AnyAsync(u => u.Id == providerId))
                return BadRequest($"Provider with ID {providerId} does not exist");

            // Validate food type exists
            if (!await _context.FoodTypes.AnyAsync(f => f.Id == dto.FoodTypeId))
                return BadRequest($"Food type with ID {dto.FoodTypeId} does not exist");

            // Validate expiry time is in the future
            if (dto.ExpiryTime.HasValue && dto.ExpiryTime.Value <= DateTime.UtcNow)
                return BadRequest("Expiry time must be in the future");

            var foodPost = new FoodPost
            {
                Title = dto.Title,
                Description = dto.Description,
                FoodTypeId = dto.FoodTypeId,
                Price = dto.Price,
                ImageUrl = dto.ImageUrl,
                IsAvailable = true,
                PickupLocation = dto.PickupLocation,
                ProviderId = providerId,
                CreatedAt = DateTime.UtcNow,
                ExpiryTime = dto.ExpiryTime ?? DateTime.UtcNow.AddDays(1), // Default if not provided
                Quantity = dto.Quantity,
            };

            _context.FoodPosts.Add(foodPost);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFoodPost), new { id = foodPost.Id }, new FoodPostDto
            {
                Id = foodPost.Id,
                Title = foodPost.Title,
                Description = foodPost.Description,
                FoodTypeId = foodPost.FoodTypeId,
                Price = foodPost.Price,
                ImageUrl = foodPost.ImageUrl,
                IsAvailable = foodPost.IsAvailable,
                CreatedAt = foodPost.CreatedAt,
                ExpiryTime = foodPost.ExpiryTime,
                PickupLocation = foodPost.PickupLocation,
                ProviderId = foodPost.ProviderId,
                ProviderName = (await _context.Users.FindAsync(providerId))?.Name,
                ProviderPhone = (await _context.Users.FindAsync(providerId))?.Phone,
                Quantity = foodPost.Quantity
            });

        }

        // DELETE: api/FoodPosts/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFoodPost(uint id)
        {
            var foodPost = await _context.FoodPosts.FindAsync(id);
            if (foodPost == null)
                return NotFound();

            _context.FoodPosts.Remove(foodPost);
            await _context.SaveChangesAsync();

            return NoContent();
        }



       

        // GET: api/FoodPosts/5/reservations
        [HttpGet("{id}/reservations")]
        public async Task<ActionResult<IEnumerable<ReservationDto>>> GetFoodPostReservations(uint id)
        {
            // Check if food post exists
            var foodPostExists = await _context.FoodPosts.AnyAsync(f => f.Id == id);
            if (!foodPostExists)
                return NotFound("Food post not found");

            // Get all reservations for this food post with related data
            var reservations = await _context.Reservations
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.Provider)
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.FoodType)
                .Include(r => r.User)
                .Where(r => r.FoodPostId == id)
                .AsSplitQuery()
                .ToListAsync();

            // Map to DTOs
            var reservationDtos = reservations.Select(r => new ReservationDto
            {
                Id = r.Id,
                FoodPostId = r.FoodPostId,
                UserId = r.UserId,
                Status = r.Status,
                Description = r.Description,
                ReservedAt = r.ReservedAt,
                PickedUpAt = r.PickedUpAt,
                PickupCode = r.PickupCode,
                QuantityReserved = r.QuantityReserved,
                FoodPostTitle = r.FoodPost?.Title,
                FoodPostPrice = r.FoodPost?.Price,
                FoodPostImages = r.FoodPost?.ImageUrl ?? Array.Empty<string>(),
                FoodTypeName = r.FoodPost?.FoodType?.Name,
                ProviderName = r.FoodPost?.Provider?.Name,
                ProviderPhone = r.FoodPost?.Provider?.Phone,
                CustomerName = r.User?.Name,
                CustomerPhone = r.User?.Phone
            }).ToList();

            return reservationDtos;
        }
    }
}