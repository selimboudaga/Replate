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
    public class SavedPostsController : ControllerBase
    {
        private readonly FoodfinderApiContext _context;

        public SavedPostsController(FoodfinderApiContext context)
        {
            _context = context;
        }

        // GET: api/SavedPosts
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SavedPostDto>>> GetSavedPosts()
        {
            return await _context.SavedPosts
                .Select(s => new SavedPostDto
                {
                    Id = s.Id,
                    UserId = s.UserId,
                    FoodPostId = s.FoodPostId,
                    SavedAt = s.SavedAt
                })
                .ToListAsync();
        }

        // GET: api/SavedPosts/5
        [HttpGet("{id}")]
        public async Task<ActionResult<SavedPostDto>> GetSavedPost(uint id)
        {
            var savedPost = await _context.SavedPosts
                .Where(s => s.Id == id)
                .Select(s => new SavedPostDto
                {
                    Id = s.Id,
                    UserId = s.UserId,
                    FoodPostId = s.FoodPostId,
                    SavedAt = s.SavedAt
                })
                .FirstOrDefaultAsync();

            if (savedPost == null)
                return NotFound();

            return savedPost;
        }

        // GET: api/SavedPosts/user/5
        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<SavedPostDto>>> GetUserSavedPosts(uint userId)
        {
            return await _context.SavedPosts
                .Where(s => s.UserId == userId)
                .Select(s => new SavedPostDto
                {
                    Id = s.Id,
                    UserId = s.UserId,
                    FoodPostId = s.FoodPostId,
                    SavedAt = s.SavedAt
                })
                .ToListAsync();
        }

        // POST: api/SavedPosts
        [HttpPost]
        public async Task<ActionResult<SavedPostDto>> PostSavedPost(CreateSavedPostDto dto)
        {
            // Check if already saved
            var existingSave = await _context.SavedPosts
                .FirstOrDefaultAsync(s => s.UserId == dto.UserId && s.FoodPostId == dto.FoodPostId);

            if (existingSave != null)
                return Conflict("Post already saved by this user");

            var savedPost = new SavedPost
            {
                UserId = dto.UserId,
                FoodPostId = dto.FoodPostId,
                SavedAt = DateTime.UtcNow
            };

            _context.SavedPosts.Add(savedPost);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSavedPost), new { id = savedPost.Id }, new SavedPostDto
            {
                Id = savedPost.Id,
                UserId = savedPost.UserId,
                FoodPostId = savedPost.FoodPostId,
                SavedAt = savedPost.SavedAt
            });
        }

        // DELETE: api/SavedPosts/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSavedPost(uint id)
        {
            var savedPost = await _context.SavedPosts.FindAsync(id);
            if (savedPost == null)
                return NotFound();

            _context.SavedPosts.Remove(savedPost);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/SavedPosts/user/5/post/10
        [HttpDelete("user/{userId}/post/{foodPostId}")]
        public async Task<IActionResult> DeleteSavedPostByUserAndPost(uint userId, uint foodPostId)
        {
            var savedPost = await _context.SavedPosts
                .FirstOrDefaultAsync(s => s.UserId == userId && s.FoodPostId == foodPostId);

            if (savedPost == null)
                return NotFound();

            _context.SavedPosts.Remove(savedPost);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}