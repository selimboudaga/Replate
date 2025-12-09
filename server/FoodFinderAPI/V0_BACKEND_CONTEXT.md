# BACKEND CONTEXT - Complete API & Data Structures for V0

## Part 1: ALL DTOs

### Authentication DTOs

```csharp
public class RegisterDto
{
    public string Email { get; set; }
    public string FullName { get; set; }
    public string Password1 { get; set; }
    public string Password2 { get; set; }
}

public class LoginDto
{
    public string Email { get; set; }
    public string Password { get; set; }
}

public class AuthResponseDto
{
    public string Token { get; set; }
    public UserDto User { get; set; }
}

public class CompleteProfileDto
{
    public string Phone { get; set; }
    public string City { get; set; }
    public string Role { get; set; }  // "User" or "Provider"
}
```

### User DTOs

```csharp
public class UserDto
{
    public uint Id { get; set; }
    public string Email { get; set; }
public string Name { get; set; }
    public string Phone { get; set; }
    public string City { get; set; }
    public string Role { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpdateUserDto
{
    public string Name { get; set; }
    public string Phone { get; set; }
    public string City { get; set; }
}
```

### Food Post DTOs

```csharp
public class CreateFoodPostDto
{
    public string Title { get; set; }
    public string Description { get; set; }
    public uint FoodTypeId { get; set; }
    public decimal Price { get; set; }
    public string[] ImageUrl { get; set; }  // Cloudinary URLs
    public string PickupLocation { get; set; }
    public DateTime ExpiryTime { get; set; }
 public uint Quantity { get; set; }
}

public class FoodPostDto
{
    public uint Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public uint FoodTypeId { get; set; }
    public decimal Price { get; set; }
    public string[] ImageUrl { get; set; }
    public bool IsAvailable { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiryTime { get; set; }
    public string PickupLocation { get; set; }
    public uint ProviderId { get; set; }
    public string ProviderName { get; set; }
    public string ProviderPhone { get; set; }
  public uint Quantity { get; set; }
    public uint QuantityReserved { get; set; }
    public uint AvailableQuantity => Quantity - QuantityReserved;
}

public class UpdateFoodPostDto
{
    public string Title { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }
    public string[] ImageUrl { get; set; }
 public string PickupLocation { get; set; }
    public DateTime ExpiryTime { get; set; }
    public uint Quantity { get; set; }
}
```

### Reservation DTOs

```csharp
public class CreateReservationDto
{
    public uint FoodPostId { get; set; }
    public uint UserId { get; set; }
    public uint QuantityReserved { get; set; }  // IMPORTANT: Quantity support
    public string Description { get; set; }
}

public class ReservationDto
{
    public uint Id { get; set; }
    public uint FoodPostId { get; set; }
    public uint UserId { get; set; }
    public string Status { get; set; }   // "Reserved", "Picked-up", "Cancelled"
    public string Description { get; set; }
    public DateTime ReservedAt { get; set; }
    public DateTime PickedUpAt { get; set; }
    public string PickupCode { get; set; }
    public uint QuantityReserved { get; set; }  // IMPORTANT: Quantity field
    public string FoodPostTitle { get; set; }
    public decimal FoodPostPrice { get; set; }
    public string ProviderName { get; set; }
    public string UserName { get; set; }
}

public class UpdateReservationDto
{
    public string Status { get; set; }      // For providers: "Picked-up", "Cancelled"
    public string Description { get; set; } // For users: update notes
}
```

### Food Type DTOs

```csharp
public class FoodTypeDto
{
    public uint Id { get; set; }
    public string Name { get; set; }
}
```

### SavedPost DTOs

```csharp
public class SavedPostDto
{
    public uint Id { get; set; }
    public uint UserId { get; set; }
    public uint FoodPostId { get; set; }
    public DateTime SavedAt { get; set; }
    public FoodPostDto FoodPost { get; set; }
}
```

---

## Part 2: API ENDPOINTS

```
BASE_URL: http://localhost:5049

AUTHENTICATION:
  POST   /api/auth/register    ? RegisterDto ? AuthResponseDto
  POST   /api/auth/login    ? LoginDto ? AuthResponseDto
  GET    /api/auth/me         ? UserDto (Authorized)
  PUT    /api/auth/me   ? UpdateUserDto ? UserDto (Authorized)
  POST   /api/auth/complete-profile   ? CompleteProfileDto ? UserDto (Authorized)

FOOD POSTS:
  GET    /api/foodposts      ? FoodPostDto[] (filters: location, foodType, minPrice, maxPrice, search)
  GET    /api/foodposts/{id}             ? FoodPostDto
  POST   /api/foodposts    ? CreateFoodPostDto ? FoodPostDto (Provider)
  PUT  /api/foodposts/{id}           ? UpdateFoodPostDto ? FoodPostDto (Provider)
  DELETE /api/foodposts/{id}         ? 204 No Content (Provider)

RESERVATIONS:
  POST   /api/reservations       ? CreateReservationDto ? ReservationDto
  GET    /api/reservations      ? ReservationDto[] (filters: status, dateRange)
  GET    /api/reservations/{id}        ? ReservationDto
  PUT    /api/reservations/{id}          ? UpdateReservationDto ? ReservationDto
  DELETE /api/reservations/{id}          ? 204 No Content (Cancel)
  GET    /api/foodposts/{id}/reservations ? ReservationDto[] (Provider only)

SAVED POSTS:
  POST   /api/savedposts/{foodPostId}    ? SavedPostDto
  DELETE /api/savedposts/{foodPostId} ? 204 No Content
  GET    /api/savedposts       ? SavedPostDto[] (filters: dateRange)

FOOD TYPES:
  GET    /api/foodtypes        ? FoodTypeDto[]

AI CHATBOT:
  POST   /api/ai/ask         ? { message: string } ? { response: string }
```

---

## Part 3: MODELS (Database Schema)

### User Model
```csharp
public class User
{
    public uint Id { get; set; }
    public string Email { get; set; }        // Unique, cannot edit
    public string PasswordHash { get; set; }
    public uint RoleId { get; set; }
    public string Name { get; set; }         // Editable
    public string Phone { get; set; }        // Editable
    public string City { get; set; }     // Editable
    public string Role { get; set; }     // "User" or "Provider" - cannot edit
    public DateTime CreatedAt { get; set; }

    public ICollection<FoodPost> FoodPosts { get; set; } = new List<FoodPost>();
  public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
    public ICollection<SavedPost> SavedPosts { get; set; } = new List<SavedPost>();
}
```

### FoodPost Model
```csharp
public class FoodPost
{
    public uint Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public uint FoodTypeId { get; set; }
    public decimal Price { get; set; }
    public string[] ImageUrl { get; set; }    // Cloudinary URLs array
    public bool IsAvailable { get; set; }    // Auto-false when qty_reserved >= qty
    public DateTime CreatedAt { get; set; }
public DateTime ExpiryTime { get; set; }
    public string PickupLocation { get; set; }
    public uint ProviderId { get; set; }

    [Column("quantity")]
    public uint Quantity { get; set; }// Total stock
    
    [Column("quantity_reserved")]
    public uint QuantityReserved { get; set; }    // Total reserved across all users

    public FoodType FoodType { get; set; }
    public User Provider { get; set; }
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
    public ICollection<SavedPost> SavedPosts { get; set; } = new List<SavedPost>();
}
```

### Reservation Model
```csharp
public class Reservation
{
    public uint Id { get; set; }
 public uint FoodPostId { get; set; }
    public uint UserId { get; set; }
    public string Status { get; set; }// "Reserved", "Picked-up", "Cancelled"
    public string Description { get; set; }            // User notes
    public DateTime ReservedAt { get; set; }
    public DateTime PickedUpAt { get; set; }
    public string PickupCode { get; set; }       // 8-char code
    
    [Column("quantity_reserved")]
    public uint QuantityReserved { get; set; }         // Quantity this specific user reserved

    public FoodPost FoodPost { get; set; }
    public User User { get; set; }
}
```

### SavedPost Model
```csharp
public class SavedPost
{
    public uint Id { get; set; }
    public uint UserId { get; set; }
    public uint FoodPostId { get; set; }
    public DateTime SavedAt { get; set; }

    public FoodPost FoodPost { get; set; }
    public User User { get; set; }
}
```

### FoodType Model
```csharp
public class FoodType
{
    public uint Id { get; set; }
    public string Name { get; set; }   // "Pizza", "Bakery", "Beverages", etc.

    public ICollection<FoodPost> FoodPosts { get; set; } = new List<FoodPost>();
}
```

---

## Part 4: QUANTITY MANAGEMENT SYSTEM

### Key Logic

1. **Availability Calculation**
   ```
   Available = FoodPost.Quantity - FoodPost.QuantityReserved
   IsAvailable = (QuantityReserved < Quantity)
   ```

2. **Reservation Creation**
   ```
   Check: RequestedQuantity <= AvailableQuantity
   If OK:
     - Create Reservation with QuantityReserved = RequestedQuantity
     - Update FoodPost: QuantityReserved += RequestedQuantity
     - If QuantityReserved >= Quantity: IsAvailable = false
   ```

3. **Reservation Cancellation**
   ```
   Get: Reservation.QuantityReserved
   Restore: FoodPost.QuantityReserved -= QuantityReserved
   Recheck: If QuantityReserved < Quantity: IsAvailable = true
   ```

### Error Messages

```
"Not enough quantity available. You requested {requested} but only {available} items available."
"Quantity must be greater than 0."
"You already have an active reservation for this post."
"This post is now unavailable. All items have been reserved."
"Reservation cancelled. {quantity} items released. Post is now available again."
```

---

## Part 5: AUTHENTICATION FLOW

### JWT Token Structure
```
Header: Authorization: Bearer {token}

Claims:
- NameIdentifier: user.Id
- Email: user.Email
- Role: user.Role
- Expiry: 24 hours
```

### Registration Flow
1. Validate email, passwords, name
2. Hash password with BCrypt
3. Create User record (default Role = "User")
4. Generate JWT token
5. Return token + user

### Login Flow
1. Find user by email
2. Verify password with BCrypt
3. If valid: Generate JWT token
4. Return token + user

### Onboarding Flow
1. User completes profile: phone, city, role
2. Update User record
3. Set Role = "User" or "Provider"
4. Redirect to appropriate dashboard

### Authorization
- All API calls include Authorization header
- Axios interceptor adds token automatically
- 401 response = redirect to login
- Logout = clear token from localStorage

---

## Part 6: IMAGE HANDLING

### Upload Flow
1. User selects images from device
2. Upload to Cloudinary (using upload preset)
3. Receive: { secure_url, public_id, ... }
4. Add secure_url to ImageUrl array
5. Include ImageUrl[] in CreateFoodPostDto
6. POST to /api/foodposts
7. Backend stores URL array in database

### Display Flow
1. Retrieve FoodPost from API
2. Get ImageUrl array from response
3. Render images using Cloudinary URLs directly
4. Images already optimized by Cloudinary

---

## Part 7: AI CHATBOT FUNCTIONS

### Available Functions (from GroqAIService)

1. **search_food_posts** - Search with filters
2. **get_post_details** - Get single post info
3. **get_user_saved_posts** - List saved posts
4. **save_post** - Save a post
5. **unsave_post** - Unsave a post
6. **create_reservation** - Reserve with quantity
7. **get_user_reservations** - List user's reservations
8. **cancel_reservation** - Cancel reservation
9. **update_reservation_notes** - Update notes
10. **get_post_reservations** - (Provider) View reservations
11. **change_reservation_status** - (Provider) Change status
12. **get_posts_by_provider** - (Provider) View own posts

### Example Prompts
- "Show me pizzas under $15"
- "Reserve 2 margherita pizzas"
- "Cancel my pizza reservation"
- "Show my reservations"
- "Save this post"
- (Provider) "Show reservations for my pizza"
- (Provider) "Mark order as picked up"

---

## Part 8: CONFIGURATION

### JWT Settings (appsettings.json)
```json
{
  "JwtSettings": {
 "SecretKey": "your-secret-key-min-32-chars",
    "Issuer": "FoodFinder",
    "Audience": "FoodFinderClients",
    "DurationInMinutes": 1440
  }
}
```

### Groq Settings (appsettings.json)
```json
{
  "GroqSettings": {
    "ApiKey": "your-groq-api-key"
  }
}
```

### Database Connection (appsettings.json)
```json
{
  "ConnectionStrings": {
    "foodFinderAPI": "server=localhost;database=foodfinder_api;user=root;password=;"
  }
}
```

---

## Part 9: ERROR RESPONSES

### Standard Error Format
```json
{
  "error": "error_code",
  "message": "Human readable error message"
}
```

### Common HTTP Status Codes
```
200 OK - Success
201 Created - Resource created
204 No Content - Success, no response body
400 Bad Request - Validation error
401 Unauthorized - Invalid token
403 Forbidden - Permission denied
404 Not Found - Resource not found
409 Conflict - Duplicate entry
500 Internal Server Error - Server error
```

### Reservation-Specific Errors
```
"Not enough quantity available. You requested {qty} but only {available} available."
"Quantity must be greater than 0."
"You already have an active reservation for this post."
"No active reservation found for this post."
"User not authorized to cancel this reservation."
```

---

## Part 10: CLOUDINARY INTEGRATION (Frontend)

### Environment Variables
```
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset
```

### Upload Function
```typescript
async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", process.env.VITE_CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );

  const data = await response.json();
  return data.secure_url;  // URL to include in CreateFoodPostDto
}
```

---

## SUMMARY FOR V0

This document provides:
? All DTOs with quantity support
? All API endpoints
? All database models
? Quantity management logic
? Authentication flow
? Image handling flow
? AI chatbot functions
? Error handling
? Configuration requirements

Use with V0_MAIN_PROMPT.md for complete frontend generation!
