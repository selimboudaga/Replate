using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using FoodFinderAPI.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FoodFinderAPI.Services
{
    public class GroqAIService : IAIService
    {
        private readonly FoodfinderApiContext _context;
        private readonly HttpClient _httpClient;
        private readonly ILogger<GroqAIService> _logger;
        private const string GroqModel = "llama-3.3-70b-versatile";
        private readonly JsonSerializerOptions _jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
        };

        private readonly string _systemPrompt =
        "You are the AI assistant for the Sustainable Food Finder application.\n" +
        "You MUST follow these rules:\n" +
        "- For USERS: help with searching posts, saving/unsaving posts, creating/cancelling/updating reservations, viewing their own reservations.\n" +
        "- For PROVIDERS: help with viewing reservations for their posts and changing reservation status.\n" +
        "- Never perform ADMIN actions. If asked to do an admin action, politely refuse.\n" +
        "- When you call a function, you will receive JSON data from the database.\n" +
        "- ALWAYS read and report the actual data from function results.\n" +
        "- Use short, clear responses based ONLY on the actual function results.\n";

        public GroqAIService(FoodfinderApiContext context, IHttpClientFactory httpClientFactory, ILogger<GroqAIService> logger)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _httpClient = httpClientFactory.CreateClient("groq");
            _logger = logger;
        }

        public async Task<string> ProcessUserQuery(string userMessage, uint userId)
        {
            if (string.IsNullOrWhiteSpace(userMessage))
                return "Empty request.";

            var requestBody = new
            {
                model = GroqModel,
                messages = new object[]
                {
                    new { role = "system", content = _systemPrompt },
                    new { role = "user", content = userMessage }
                },
                tools = BuildFunctionsSchema()
            };

            var responseJson = await PostWithRetriesAsync("chat/completions", requestBody);

            if (responseJson.StartsWith("AI daily limit reached") || responseJson.StartsWith("Something went wrong"))
                return responseJson;

            JsonDocument root;
            try
            {
                root = JsonDocument.Parse(responseJson);
            }
            catch (JsonException ex)
            {
                _logger.LogError(ex, "Failed to parse Groq response as JSON: {Response}", responseJson);
                return "Something went wrong. Please try again!";
            }

            using (root)
            {
                var message = root.RootElement.GetProperty("choices")[0].GetProperty("message");

                if (message.TryGetProperty("tool_calls", out var toolCalls))
                {
                    var toolCall = toolCalls[0];
                    var toolCallId = toolCall.GetProperty("id").GetString()!;
                    var fnName = toolCall.GetProperty("function").GetProperty("name").GetString()!;
                    var fnArgsRaw = toolCall.GetProperty("function").GetProperty("arguments").GetString();

                    JsonElement argsJson;
                    try
                    {
                        argsJson = NormalizeArgs(fnArgsRaw);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to parse function arguments: {args}", fnArgsRaw);
                        return "Something went wrong. Please try rephrasing your request.";
                    }

                    object fnResult;
                    try
                    {
                        fnResult = await ExecuteFunction(fnName, argsJson, userId);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Error executing function {fn}", fnName);
                        fnResult = new { error = "internal_error", message = "Something went wrong. Please try again." };
                    }

                    return await SendToolResponseToGroq(
                        toolCallId,
                        fnName,
                        fnArgsRaw ?? "{}",
                        fnResult,
                        _systemPrompt,
                        userMessage,
                        message
                    );
                }

                if (message.TryGetProperty("content", out var contentNode))
                    return contentNode.GetString() ?? "No response.";

                return "No response.";
            }
        }

        private object[] BuildFunctionsSchema()
        {
            object BuildFunction(string name, string description, object parameters)
                => new
                {
                    type = "function",
                    function = new { name, description, parameters }
                };

            return new object[]
            {
                BuildFunction("search_food_posts","Search available food posts", new {
                    type = "object",
                    properties = new {
                        location = new { type = "string", nullable = true },
                        foodType = new { type = "string", nullable = true },
                        keyword = new { type = "string", nullable = true },
                        maxPrice = new { type = "number", nullable = true },
                        minPrice = new { type = "number", nullable = true },
                        timeFilter = new { type = "string", description = "today, yesterday, this_week, last_week, this_month, last_month, all", nullable = true }
                    }
                }),
                BuildFunction("get_post_details","Get post details", new {
                    type = "object",
                    required = new[] { "postTitle" },
                    properties = new { postTitle = new { type = "string" } }
                }),
                BuildFunction("get_user_saved_posts","List user's saved posts", new {
                    type = "object",
                    properties = new { timeFilter = new { type = "string", description = "today, yesterday, this_week, last_week, this_month, last_month, all", nullable = true } }
                }),
                BuildFunction("save_post","Save a post", new {
                    type = "object",
                    required = new[] { "providerName", "postTitle" },
                    properties = new {
                        providerName = new { type = "string" },
                        postTitle = new { type = "string" }
                    }
                }),
                BuildFunction("unsave_post","Unsave a post", new {
                    type = "object",
                    required = new[] { "providerName", "postTitle" },
                    properties = new {
                        providerName = new { type = "string" },
                        postTitle = new { type = "string" }
                    }
                }),
                BuildFunction("create_reservation","Create a reservation with specific quantity", new {
                    type = "object",
                    required = new[] { "providerName", "postTitle", "quantity" },
                    properties = new {
                        providerName = new { type = "string" },
                        postTitle = new { type = "string" },
                        quantity = new { type = "integer", description = "Number of items to reserve (must be > 0)" },
                        notes = new { type = "string", nullable = true }
                    }
                }),
                BuildFunction("get_user_reservations","List user's reservations by status", new {
                    type = "object",
                    properties = new {
                        status = new { type = "string", description = "Reserved, Picked-up, Cancelled, or all", nullable = true },
                        timeFilter = new { type = "string", description = "today, yesterday, this_week, last_week, this_month, last_month, all", nullable = true }
                    }
                }),
                BuildFunction("cancel_reservation","Cancel reservation", new {
                    type = "object",
                    required = new[] { "providerName", "postTitle" },
                    properties = new {
                        providerName = new { type = "string" },
                        postTitle = new { type = "string" }
                    }
                }),
                BuildFunction("update_reservation_notes","Update reservation notes", new {
                    type = "object",
                    required = new[] { "providerName", "postTitle", "notes" },
                    properties = new {
                        providerName = new { type = "string" },
                        postTitle = new { type = "string" },
                        notes = new { type = "string" }
                    }
                }),
                BuildFunction("get_post_reservations","Get all reservations for a post (Provider only)", new {
                    type = "object",
                    required = new[] { "postTitle" },
                    properties = new {
                        postTitle = new { type = "string" },
                        status = new { type = "string", description = "Reserved, Picked-up, Cancelled, or all", nullable = true },
                        timeFilter = new { type = "string", description = "today, yesterday, this_week, last_week, this_month, last_month, all", nullable = true }
                    }
                }),
                BuildFunction("change_reservation_status","Change reservation status (Provider only)", new {
                    type = "object",
                    required = new[] { "postTitle", "newStatus" },
                    properties = new {
                        postTitle = new { type = "string" },
                        newStatus = new { type = "string", description = "Reserved, Picked-up, or Cancelled" }
                    }
                }),
                BuildFunction("get_posts_by_provider","List posts by provider", new {
                    type = "object",
                    properties = new { providerName = new { type = "string" } }
                })
            };
        }

        private async Task<string> SendToolResponseToGroq(
            string toolCallId,
            string fnName,
            string fnArgsRawJson,
            object fnResult,
            string systemPrompt,
            string userMessage,
            JsonElement assistantOriginalMsg
        )
        {
            var followupBody = new
            {
                model = GroqModel,
                messages = new object[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = userMessage },
                    new { role = "assistant", tool_calls = new[] {
                        new {
                            id = toolCallId,
                            type = "function",
                            function = new { name = fnName, arguments = fnArgsRawJson }
                        }
                    }},
                    new { role = "tool", tool_call_id = toolCallId, content = JsonSerializer.Serialize(fnResult, _jsonOptions) }
                }
            };

            var responseJson = await PostWithRetriesAsync("chat/completions", followupBody);
            using var root = JsonDocument.Parse(responseJson);
            if (!root.RootElement.TryGetProperty("choices", out var choices))
                return responseJson;
            var msg = choices[0].GetProperty("message");
            return msg.TryGetProperty("content", out var c) ? c.GetString() ?? "Done." : "Done.";
        }

        private JsonElement NormalizeArgs(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw))
                return JsonDocument.Parse("{}").RootElement;

            raw = raw.Trim();
            if ((raw.StartsWith("\"") && raw.EndsWith("\"")) || raw.StartsWith("{") == false)
            {
                try
                {
                    if (raw.StartsWith("\"") && raw.EndsWith("\""))
                    {
                        var unquoted = JsonSerializer.Deserialize<string>(raw);
                        return JsonDocument.Parse(unquoted ?? "{}").RootElement;
                    }
                }
                catch { }
            }

            return JsonDocument.Parse(raw).RootElement;
        }

        private async Task<object> ExecuteFunction(string fn, JsonElement args, uint userId)
        {
            return fn switch
            {
                "search_food_posts" => await SearchFoodPosts(args),
                "get_post_details" => await GetPostDetails(GetString(args, "postTitle") ?? ""),
                "get_user_saved_posts" => await GetUserSavedPosts(userId, GetString(args, "timeFilter")),
                "save_post" => await SavePost(userId, GetString(args, "providerName")!, GetString(args, "postTitle")!),
                "unsave_post" => await UnsavePost(userId, GetString(args, "providerName")!, GetString(args, "postTitle")!),
                "create_reservation" => await CreateReservation(userId, GetString(args, "providerName")!, GetString(args, "postTitle")!, GetUint(args, "quantity"), GetString(args, "notes")),
                "get_user_reservations" => await GetUserReservations(userId, GetString(args, "status"), GetString(args, "timeFilter")),
                "cancel_reservation" => await CancelReservation(userId, GetString(args, "providerName")!, GetString(args, "postTitle")!),
                "update_reservation_notes" => await UpdateReservationNotes(userId, GetString(args, "providerName")!, GetString(args, "postTitle")!, GetString(args, "notes")!),
                "get_post_reservations" => await GetPostReservations(userId, GetString(args, "postTitle")!, GetString(args, "status"), GetString(args, "timeFilter")),
                "change_reservation_status" => await ChangeReservationStatus(userId, GetString(args, "postTitle")!, GetString(args, "newStatus")!),
                "get_posts_by_provider" => await GetPostsByProvider(GetString(args, "providerName")!),
                _ => new { error = "unknown_function", message = "Something went wrong. Please try again." }
            };
        }

        private static string? GetString(JsonElement e, string prop)
        {
            if (e.ValueKind != JsonValueKind.Object) return null;
            if (!e.TryGetProperty(prop, out var v)) return null;
            if (v.ValueKind == JsonValueKind.Null) return null;
            return v.GetString();
        }

        private static uint GetUint(JsonElement e, string prop)
        {
            if (e.ValueKind != JsonValueKind.Object) return 0;
            if (!e.TryGetProperty(prop, out var v)) return 0;
            if (v.ValueKind == JsonValueKind.Null) return 0;
            if (v.ValueKind == JsonValueKind.Number && v.TryGetUInt32(out var result))
                return result;
            return 0;
        }

        // ============ USER FUNCTIONS ============

        private async Task<object> SearchFoodPosts(JsonElement args)
        {
            var query = _context.FoodPosts
                .Include(f => f.FoodType)
                .Include(f => f.Provider)
                .Where(f => f.IsAvailable == true && f.ExpiryTime > DateTime.UtcNow);

            if (!string.IsNullOrWhiteSpace(GetString(args, "location")))
            {
                var loc = GetString(args, "location")!.ToLower();
                query = query.Where(f => f.PickupLocation != null && f.PickupLocation.ToLower().Contains(loc));
            }
            if (!string.IsNullOrWhiteSpace(GetString(args, "foodType")))
            {
                var typeVal = GetString(args, "foodType")!.ToLower();
                query = query.Where(f => f.FoodType.Name.ToLower().Contains(typeVal) || f.Title.ToLower().Contains(typeVal));
            }
            if (!string.IsNullOrWhiteSpace(GetString(args, "keyword")))
            {
                var kw = GetString(args, "keyword")!;
                query = query.Where(f => f.Title.Contains(kw) || (f.Description != null && f.Description.Contains(kw)));
            }
            if (args.TryGetProperty("maxPrice", out var max) && max.ValueKind == JsonValueKind.Number)
                query = query.Where(f => f.Price <= max.GetDecimal());
            if (args.TryGetProperty("minPrice", out var min) && min.ValueKind == JsonValueKind.Number)
                query = query.Where(f => f.Price >= min.GetDecimal());

            var posts = await query.OrderByDescending(f => f.CreatedAt).Take(20).ToListAsync();

            return new
            {
                status = "success",
                count = posts.Count,
                message = posts.Count == 0 ? "No food posts match your criteria" : $"Found {posts.Count} food posts",
                posts = posts.Select(p => new
                {
                    id = p.Id,
                    title = p.Title,
                    description = p.Description,
                    type = p.FoodType.Name,
                    price = p.Price,
                    location = p.PickupLocation,
                    provider = p.Provider.Name,
                    expiryTime = p.ExpiryTime
                })
            };
        }

        private async Task<object> GetPostDetails(string postTitle)
        {
            if (string.IsNullOrWhiteSpace(postTitle))
                return new { error = "missing_post_title", message = "Please provide a post title." };

            var post = await _context.FoodPosts
                .Include(f => f.FoodType)
                .Include(f => f.Provider)
                .FirstOrDefaultAsync(f => f.Title.ToLower().Contains(postTitle.ToLower()));

            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            return new
            {
                id = post.Id,
                title = post.Title,
                description = post.Description,
                type = post.FoodType.Name,
                price = post.Price,
                images = post.ImageUrl,
                location = post.PickupLocation,
                provider = new { id = post.Provider.Id, name = post.Provider.Name, phone = post.Provider.Phone },
                available = post.IsAvailable,
                expiryTime = post.ExpiryTime,
                createdAt = post.CreatedAt
            };
        }

        private async Task<object> GetUserSavedPosts(uint userId, string? timeFilter)
        {
            var query = _context.SavedPosts
                .Include(s => s.FoodPost)
                .ThenInclude(f => f.FoodType)
                .Where(s => s.UserId == userId);

            query = ApplyTimeFilter(query, timeFilter, s => s.SavedAt);

            var saved = await query.OrderByDescending(s => s.SavedAt).ToListAsync();
            return new
            {
                count = saved.Count,
                message = saved.Count == 0 ? "No saved posts found" : $"Found {saved.Count} saved post(s)",
                posts = saved.Select(s => new
                {
                    id = s.FoodPost.Id,
                    title = s.FoodPost.Title,
                    type = s.FoodPost.FoodType.Name,
                    price = s.FoodPost.Price,
                    location = s.FoodPost.PickupLocation,
                    savedAt = s.SavedAt
                })
            };
        }

        private async Task<object> SavePost(uint userId, string providerName, string postTitle)
        {
            var post = await FindPostFlexible(providerName, postTitle);
            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            if (await _context.SavedPosts.AnyAsync(s => s.UserId == userId && s.FoodPostId == post.Id))
                return new { success = false, message = "You've already saved this post." };

            _context.SavedPosts.Add(new SavedPost { UserId = userId, FoodPostId = post.Id, SavedAt = DateTime.UtcNow });
            await _context.SaveChangesAsync();
            return new { success = true, message = "Post saved successfully!" };
        }

        private async Task<object> UnsavePost(uint userId, string providerName, string postTitle)
        {
            var post = await FindPostFlexible(providerName, postTitle);
            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            var savedPost = await _context.SavedPosts
                .FirstOrDefaultAsync(s => s.UserId == userId && s.FoodPostId == post.Id);

            if (savedPost == null)
                return new { success = false, message = "This post is not in your saved list." };

            _context.SavedPosts.Remove(savedPost);
            await _context.SaveChangesAsync();
            return new { success = true, message = "Post unsaved successfully!" };
        }

        private async Task<object> CreateReservation(uint userId, string providerName, string postTitle, uint quantity, string? notes)
        {
            var post = await FindPostFlexible(providerName, postTitle);
            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            // Validate quantity
            if (quantity <= 0)
                return new { error = "invalid_quantity", message = "Quantity must be greater than 0." };

            // Check if enough quantity is available
            uint availableQuantity = post.Quantity - post.QuantityReserved;
            if (quantity > availableQuantity)
                return new { error = "insufficient_quantity", message = $"Not enough quantity available. You requested {quantity} but only {availableQuantity} items available." };

            var existingReservation = await _context.Reservations
                .FirstOrDefaultAsync(r => r.FoodPostId == post.Id && r.UserId == userId && r.Status == "Reserved");

            if (existingReservation != null)
                return new { error = "already_reserved", message = "You already have an active reservation for this post. Please cancel it first if you want to make a new one." };

            var reservation = new Reservation
            {
                UserId = userId,
                FoodPostId = post.Id,
                Status = "Reserved",
                Description = notes,
                ReservedAt = DateTime.UtcNow,
                PickupCode = Guid.NewGuid().ToString("N")[..8].ToUpper(),
                QuantityReserved = quantity
            };

            _context.Reservations.Add(reservation);
            post.QuantityReserved += quantity;

            // Check if post is now fully reserved
            if (post.QuantityReserved >= post.Quantity)
            {
                post.IsAvailable = false;
                // Additional info message
                var remainingAfter = post.Quantity - post.QuantityReserved;
                if (remainingAfter == 0)
                {
                    // Store this info to include in response
                }
            }

            await _context.SaveChangesAsync();

            return new
            {
                success = true,
                message = (post.IsAvailable ?? true) ? $"Reservation created successfully! {post.Quantity - post.QuantityReserved} items still available." : "Reservation created successfully! This was the last available item(s) - post is now unavailable.",
                reservationId = reservation.Id,
                pickupCode = reservation.PickupCode,
                quantityReserved = reservation.QuantityReserved,
                postNowUnavailable = !(post.IsAvailable ?? true)
            };
        }

        private async Task<object> GetUserReservations(uint userId, string? status, string? timeFilter)
        {
            var query = _context.Reservations
                .Include(r => r.FoodPost)
                .ThenInclude(f => f.FoodType)
                .Where(r => r.UserId == userId);

            var statusFilter = (status ?? "Reserved").Trim();
            if (!statusFilter.Equals("all", StringComparison.OrdinalIgnoreCase))
                query = query.Where(r => r.Status == statusFilter);

            query = ApplyTimeFilter(query, timeFilter, r => r.ReservedAt);

            var list = await query.OrderByDescending(r => r.ReservedAt).ToListAsync();

            return new
            {
                count = list.Count,
                message = list.Count == 0 ? "No reservations found" : $"Found {list.Count} reservation(s)",
                reservations = list.Select(r => new
                {
                    id = r.Id,
                    title = r.FoodPost.Title,
                    status = r.Status,
                    pickupCode = r.PickupCode,
                    reservedAt = r.ReservedAt,
                    notes = r.Description
                })
            };
        }

        private async Task<object> CancelReservation(uint userId, string providerName, string postTitle)
        {
            var post = await FindPostFlexible(providerName, postTitle);
            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            var reservation = await _context.Reservations
                .FirstOrDefaultAsync(r => r.FoodPostId == post.Id && r.UserId == userId && r.Status == "Reserved");

            if (reservation == null)
                return new { error = "reservation_not_found", message = "You don't have an active reservation for this post." };

            // Store the reserved quantity before cancelling
            uint quantityBeingReleased = reservation.QuantityReserved;
            bool wasUnavailable = !(post.IsAvailable ?? true);

            // Restore quantity
            post.QuantityReserved -= quantityBeingReleased;
            
            // Make post available again if it now has available items
            if (post.QuantityReserved < post.Quantity)
                post.IsAvailable = true;

            reservation.Status = "Cancelled";
            await _context.SaveChangesAsync();

            return new 
            { 
                success = true, 
                message = wasUnavailable 
                    ? $"Reservation cancelled successfully! Released {quantityBeingReleased} item(s). Post is now available again." 
                    : $"Reservation cancelled successfully! Released {quantityBeingReleased} item(s).",
                quantityReleased = quantityBeingReleased,
                postNowAvailable = post.IsAvailable ?? true,
                availableQuantityNow = post.Quantity - post.QuantityReserved
            };
        }

        private async Task<object> UpdateReservationNotes(uint userId, string providerName, string postTitle, string notes)
        {
            var post = await FindPostFlexible(providerName, postTitle);
            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post." };

            var reservation = await _context.Reservations
                .FirstOrDefaultAsync(r => r.FoodPostId == post.Id && r.UserId == userId && r.Status == "Reserved");

            if (reservation == null)
                return new { error = "reservation_not_found", message = "You don't have an active reservation for this post." };

            reservation.Description = notes;
            await _context.SaveChangesAsync();

            return new
            {
                success = true,
                message = "Reservation notes updated successfully!",
                reservationId = reservation.Id,
                newNotes = notes
            };
        }

        // ============ PROVIDER FUNCTIONS ============

        private async Task<object> GetPostReservations(uint userId, string postTitle, string? status, string? timeFilter)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null || user.Role != "Provider")
                return new { error = "not_provider", message = "Only food providers can view post reservations." };

            var post = await _context.FoodPosts
                .Include(p => p.FoodType)
                .FirstOrDefaultAsync(p => p.Title.ToLower().Contains(postTitle.ToLower()) && p.ProviderId == userId);

            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post in your listings." };

            var query = _context.Reservations
                .Include(r => r.User)
                .Where(r => r.FoodPostId == post.Id);

            var statusFilter = (status ?? "all").Trim();
            if (!statusFilter.Equals("all", StringComparison.OrdinalIgnoreCase))
                query = query.Where(r => r.Status == statusFilter);

            query = ApplyTimeFilter(query, timeFilter, r => r.ReservedAt);

            var reservations = await query.ToListAsync();

            return new
            {
                count = reservations.Count,
                message = reservations.Count == 0 ? "No reservations found" : $"Found {reservations.Count} reservation(s)",
                postTitle = post.Title,
                reservations = reservations.Select(r => new
                {
                    id = r.Id,
                    userName = r.User.Name,
                    userPhone = r.User.Phone,
                    status = r.Status,
                    pickupCode = r.PickupCode,
                    reservedAt = r.ReservedAt,
                    notes = r.Description
                })
            };
        }

        private async Task<object> ChangeReservationStatus(uint userId, string postTitle, string newStatus)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null || user.Role != "Provider")
                return new { error = "not_provider", message = "Only food providers can change reservation status." };

            var validStatuses = new[] { "Reserved", "Picked-up", "Cancelled" };
            if (!validStatuses.Contains(newStatus))
                return new { error = "invalid_status", message = "Status must be Reserved, Picked-up, or Cancelled." };

            var post = await _context.FoodPosts
                .FirstOrDefaultAsync(p => p.Title.ToLower().Contains(postTitle.ToLower()) && p.ProviderId == userId);

            if (post == null)
                return new { error = "post_not_found", message = "Could not find that post in your listings." };

            var reservation = await _context.Reservations
                .FirstOrDefaultAsync(r => r.FoodPostId == post.Id && r.Status == "Reserved");

            if (reservation == null)
                return new { error = "no_active_reservation", message = "No active reservation found for this post." };

            reservation.Status = newStatus;
            if (newStatus == "Cancelled")
                post.IsAvailable = true;

            await _context.SaveChangesAsync();

            return new
            {
                success = true,
                message = $"Reservation status changed to {newStatus}",
                reservationId = reservation.Id,
                newStatus = newStatus
            };
        }

        private async Task<object> GetPostsByProvider(string providerName)
        {
            if (string.IsNullOrWhiteSpace(providerName))
                return new { count = 0, posts = Array.Empty<object>(), message = "Please provide a provider name." };

            var posts = await _context.FoodPosts
                .Include(f => f.FoodType)
                .Include(f => f.Provider)
                .Where(f => f.Provider.Name.ToLower().Contains(providerName.ToLower()))
                .ToListAsync();

            return new
            {
                count = posts.Count,
                message = posts.Count == 0 ? "No posts found from this provider" : $"Found {posts.Count} post(s)",
                posts = posts.Select(p => new
                {
                    id = p.Id,
                    title = p.Title,
                    price = p.Price,
                    type = p.FoodType.Name,
                    location = p.PickupLocation
                })
            };
        }

        private async Task<FoodPost?> FindPostFlexible(string providerName, string postTitle)
        {
            if (string.IsNullOrWhiteSpace(providerName) && string.IsNullOrWhiteSpace(postTitle))
                return null;

            return await _context.FoodPosts
                .Include(f => f.Provider)
                .Include(f => f.FoodType)
                .FirstOrDefaultAsync(f =>
                    (string.IsNullOrWhiteSpace(providerName) || f.Provider.Name.ToLower().Contains(providerName.ToLower())) &&
                    (string.IsNullOrWhiteSpace(postTitle) || f.Title.ToLower().Contains(postTitle.ToLower()))
                );
        }

        private IQueryable<T> ApplyTimeFilter<T>(IQueryable<T> query, string? timeFilter, System.Linq.Expressions.Expression<Func<T, DateTime>> dateSelector)
        {
            var filter = (timeFilter ?? "all").ToLower().Replace(" ", "_");

            return filter switch
            {
                "today" => query.Where(BuildDateFilter(dateSelector, DateTime.Today, DateTime.Today.AddDays(1))),
                "yesterday" => query.Where(BuildDateFilter(dateSelector, DateTime.Today.AddDays(-1), DateTime.Today)),
                "this_week" => query.Where(BuildDateFilter(dateSelector, GetStartOfWeek(DateTime.Today), DateTime.Today.AddDays(1))),
                "last_week" => query.Where(BuildDateFilter(dateSelector, GetStartOfWeek(DateTime.Today).AddDays(-7), GetStartOfWeek(DateTime.Today))),
                "this_month" => query.Where(BuildDateFilter(dateSelector, new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1), DateTime.Today.AddDays(1))),
                "last_month" => query.Where(BuildDateFilter(dateSelector, new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1).AddMonths(-1), new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1))),
                _ => query
            };
        }

        private System.Linq.Expressions.Expression<Func<T, bool>> BuildDateFilter<T>(
            System.Linq.Expressions.Expression<Func<T, DateTime>> dateSelector,
            DateTime start,
            DateTime end)
        {
            var param = dateSelector.Parameters[0];
            var dateProperty = dateSelector.Body;

            var startComparison = System.Linq.Expressions.Expression.GreaterThanOrEqual(dateProperty, System.Linq.Expressions.Expression.Constant(start));
            var endComparison = System.Linq.Expressions.Expression.LessThan(dateProperty, System.Linq.Expressions.Expression.Constant(end));
            var combined = System.Linq.Expressions.Expression.AndAlso(startComparison, endComparison);

            return System.Linq.Expressions.Expression.Lambda<Func<T, bool>>(combined, param);
        }

        private DateTime GetStartOfWeek(DateTime date)
        {
            int diff = (7 + (date.DayOfWeek - DayOfWeek.Monday)) % 7;
            return date.AddDays(-1 * diff).Date;
        }

        private async Task<string> PostWithRetriesAsync(string url, object body, int maxRetries = 3)
        {
            var json = JsonSerializer.Serialize(body, _jsonOptions);

            for (int attempt = 1; attempt <= maxRetries; attempt++)
            {
                try
                {
                    using var content = new StringContent(json, Encoding.UTF8, "application/json");
                    using var resp = await _httpClient.PostAsync(url, content);
                    var text = await resp.Content.ReadAsStringAsync();

                    if (resp.IsSuccessStatusCode)
                        return text;

                    _logger.LogWarning("Groq API returned {Status} on attempt {Attempt}", resp.StatusCode, attempt);

                    if ((int)resp.StatusCode == 429)
                    {
                        if (resp.Headers.TryGetValues("Retry-After", out var values))
                        {
                            if (double.TryParse(values.FirstOrDefault(), out var retrySeconds))
                            {
                                var minutes = Math.Floor(retrySeconds / 60);
                                return $"AI daily limit reached. Please try again in {minutes + 1} minutes.";
                            }
                        }
                        return "AI daily limit reached. Please try again later.";
                    }

                    if ((int)resp.StatusCode == 400)
                        return "Something went wrong. Please try again!";

                    if ((int)resp.StatusCode >= 400 && (int)resp.StatusCode < 500)
                        throw new Exception($"GROQ ERROR {(int)resp.StatusCode}: {text}");
                }
                catch (Exception ex) when (attempt < maxRetries)
                {
                    _logger.LogWarning(ex, "Attempt {Attempt} failed, will retry", attempt);
                    await Task.Delay(TimeSpan.FromMilliseconds(200 * attempt * attempt));
                }
            }

            throw new Exception("Failed to call GROQ API after retries.");
        }
    }
}