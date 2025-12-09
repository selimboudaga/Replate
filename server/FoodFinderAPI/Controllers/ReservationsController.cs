using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FoodFinderAPI.Models;
using FoodFinderAPI.Dtos;

namespace FoodFinderAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReservationsController : ControllerBase
    {
        private readonly FoodfinderApiContext _context;

        public ReservationsController(FoodfinderApiContext context)
        {
            _context = context;
        }

        // GET: api/Reservations
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ReservationDto>>> GetReservations([FromQuery] string? status)
        {
            // First, get the base query with all includes
            IQueryable<Reservation> query = _context.Reservations
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.Provider)
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.FoodType)
                .Include(r => r.User)
                .AsSplitQuery();

            // Apply filter only if status is provided
            if (!string.IsNullOrEmpty(status) && status != "all")
            {
                query = query.Where(r => r.Status == status);
            }

            // Materialize the data first with all includes
            var reservations = await query.ToListAsync();

            // Then project to DTOs in memory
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

        // GET: api/Reservations/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ReservationDto>> GetReservation(uint id)
        {
            var reservation = await _context.Reservations
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.Provider)
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.FoodType)
                .Include(r => r.User)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reservation == null)
                return NotFound();

            var dto = new ReservationDto
            {
                Id = reservation.Id,
                FoodPostId = reservation.FoodPostId,
                UserId = reservation.UserId,
                Status = reservation.Status,
                Description = reservation.Description,
                ReservedAt = reservation.ReservedAt,
                PickedUpAt = reservation.PickedUpAt,
                PickupCode = reservation.PickupCode,
                QuantityReserved = reservation.QuantityReserved,
                FoodPostTitle = reservation.FoodPost?.Title,
                FoodPostPrice = reservation.FoodPost?.Price,
                FoodPostImages = reservation.FoodPost?.ImageUrl ?? Array.Empty<string>(),
                FoodTypeName = reservation.FoodPost?.FoodType?.Name,
                ProviderName = reservation.FoodPost?.Provider?.Name,
                ProviderPhone = reservation.FoodPost?.Provider?.Phone,
                CustomerName = reservation.User?.Name,
                CustomerPhone = reservation.User?.Phone
            };

            return dto;
        }

        // GET: api/Reservations/debug/5 - Diagnostic endpoint
        [HttpGet("debug/{id}")]
        public async Task<ActionResult<object>> DebugReservation(uint id)
        {
            var reservation = await _context.Reservations
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.Provider)
                .Include(r => r.FoodPost)
                    .ThenInclude(f => f.FoodType)
                .Include(r => r.User)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reservation == null)
                return NotFound();

            return new
            {
                ReservationId = reservation.Id,
                ReservationNotes = reservation.Description,
                HasFoodPost = reservation.FoodPost != null,
                FoodPostId = reservation.FoodPostId,
                FoodPostTitle = reservation.FoodPost?.Title,
                HasFoodType = reservation.FoodPost?.FoodType != null,
                FoodTypeName = reservation.FoodPost?.FoodType?.Name,
                HasProvider = reservation.FoodPost?.Provider != null,
                ProviderId = reservation.FoodPost?.ProviderId,
                ProviderName = reservation.FoodPost?.Provider?.Name,
                ProviderPhone = reservation.FoodPost?.Provider?.Phone,
                HasUser = reservation.User != null,
                UserId = reservation.UserId,
                CustomerName = reservation.User?.Name,
                CustomerPhone = reservation.User?.Phone
            };
        }

        // PUT: api/Reservations/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutReservation(uint id, UpdateReservationDto dto)
        {
            var reservation = await _context.Reservations
                .Include(r => r.FoodPost)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reservation == null)
                return NotFound();

            var previousStatus = reservation.Status;

            // Update status
            if (dto.Status != null)
                reservation.Status = dto.Status;

            // If status changed to Cancelled, restore quantity
            if (dto.Status == "Cancelled" && previousStatus != "Cancelled")
            {
                reservation.FoodPost.QuantityReserved -= reservation.QuantityReserved;
                if (reservation.FoodPost.QuantityReserved < reservation.FoodPost.Quantity)
                    reservation.FoodPost.IsAvailable = true;
            }

            // Update other fields (including notes/description)
            if (dto.Description != null)
                reservation.Description = dto.Description;

            if (dto.PickedUpAt.HasValue)
                reservation.PickedUpAt = dto.PickedUpAt;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // POST: api/Reservations
        [HttpPost]
        public async Task<ActionResult<ReservationDto>> PostReservation(CreateReservationDto dto)
        {
            // Validate quantity is provided
            if (dto.QuantityReserved <= 0)
                return BadRequest("Quantity must be greater than 0");

            // Get the food post
            var foodPost = await _context.FoodPosts.FindAsync(dto.FoodPostId);
            if (foodPost == null)
                return NotFound("Food post not found");

            // Check if enough quantity is available
            uint availableQuantity = foodPost.Quantity - foodPost.QuantityReserved;
            if (dto.QuantityReserved > availableQuantity)
                return BadRequest($"Not enough quantity available. Available: {availableQuantity}");

            // Generate a unique pickup code
            var pickupCode = Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper();

            // Create reservation (with notes/description)
            var reservation = new Reservation
            {
                FoodPostId = dto.FoodPostId,
                UserId = dto.UserId,
                Status = "Reserved",
                Description = dto.Description, // ⭐ Save reservation notes
                ReservedAt = DateTime.UtcNow,
                PickupCode = pickupCode,
                QuantityReserved = dto.QuantityReserved
            };

            // Update food post quantity reserved
            foodPost.QuantityReserved += dto.QuantityReserved;

            // If all quantity is reserved, mark as unavailable
            if (foodPost.QuantityReserved >= foodPost.Quantity)
                foodPost.IsAvailable = false;

            _context.Reservations.Add(reservation);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetReservation), new { id = reservation.Id }, new ReservationDto
            {
                Id = reservation.Id,
                FoodPostId = reservation.FoodPostId,
                UserId = reservation.UserId,
                Status = reservation.Status,
                Description = reservation.Description,
                ReservedAt = reservation.ReservedAt,
                PickedUpAt = reservation.PickedUpAt,
                PickupCode = reservation.PickupCode,
                QuantityReserved = reservation.QuantityReserved
            });
        }

        // DELETE: api/Reservations/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReservation(uint id)
        {
            var reservation = await _context.Reservations
                .Include(r => r.FoodPost)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reservation == null)
                return NotFound();

            // Restore quantity to food post
            var foodPost = reservation.FoodPost;
            foodPost.QuantityReserved -= reservation.QuantityReserved;

            // If there is now available quantity, mark as available
            if (foodPost.QuantityReserved < foodPost.Quantity)
                foodPost.IsAvailable = true;

            _context.Reservations.Remove(reservation);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}