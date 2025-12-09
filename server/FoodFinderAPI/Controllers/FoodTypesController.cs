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
    public class FoodTypesController : ControllerBase
    {
        private readonly FoodfinderApiContext _context;

        public FoodTypesController(FoodfinderApiContext context)
        {
            _context = context;
        }

        // GET: api/FoodTypes
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FoodTypeDto>>> GetFoodTypes()
        {
            return await _context.FoodTypes
                .Select(f => new FoodTypeDto
                {
                    Id = f.Id,
                    Name = f.Name
                })
                .ToListAsync();
        }

        // GET: api/FoodTypes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<FoodTypeDto>> GetFoodType(uint id)
        {
            var foodType = await _context.FoodTypes
                .Where(f => f.Id == id)
                .Select(f => new FoodTypeDto
                {
                    Id = f.Id,
                    Name = f.Name
                })
                .FirstOrDefaultAsync();

            if (foodType == null)
                return NotFound();

            return foodType;
        }

        // PUT: api/FoodTypes/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutFoodType(uint id, UpdateFoodTypeDto dto)
        {
            var foodType = await _context.FoodTypes.FindAsync(id);
            if (foodType == null)
                return NotFound();

            foodType.Name = dto.Name;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Handle unique constraint violation
                if (await _context.FoodTypes.AnyAsync(f => f.Name == dto.Name && f.Id != id))
                    return Conflict("A food type with this name already exists");
                throw;
            }

            return NoContent();
        }

        // POST: api/FoodTypes
        [HttpPost]
        public async Task<ActionResult<FoodTypeDto>> PostFoodType(CreateFoodTypeDto dto)
        {
            // Check if food type already exists
            if (await _context.FoodTypes.AnyAsync(f => f.Name == dto.Name))
                return Conflict("A food type with this name already exists");

            var foodType = new FoodType
            {
                Name = dto.Name
            };

            _context.FoodTypes.Add(foodType);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFoodType), new { id = foodType.Id }, new FoodTypeDto
            {
                Id = foodType.Id,
                Name = foodType.Name
            });
        }

        // DELETE: api/FoodTypes/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteFoodType(uint id)
        {
            var foodType = await _context.FoodTypes.FindAsync(id);
            if (foodType == null)
                return NotFound();

            // Check if any food posts are using this type
            if (await _context.FoodPosts.AnyAsync(f => f.FoodTypeId == id))
                return BadRequest("Cannot delete food type that is being used by food posts");

            _context.FoodTypes.Remove(foodType);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}