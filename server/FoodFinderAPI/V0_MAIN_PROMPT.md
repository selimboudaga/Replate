# Complete V0 Frontend Generation Prompt for Food Finder App

## Project Overview
Build a full-stack Sustainable Food Finder application with NextJS that connects food providers (restaurants, bakeries) with consumers to reduce food waste. The app features an AI chatbot powered by Groq LLM for intelligent reservations, a complex role-based UI system, and real-time food post management with quantity tracking.

## Tech Stack Requirements
- **Framework**: Nextjs  with TypeScript
- **Styling**: TailwindCSS v4
- **UI Components**: Shadcn UI (use @/components/ui for imports)
- **HTTP Client**: Axios with interceptors
- **Icons**: React-Icons (FiX, BsX, MdX, AiX libraries)
- **Project Structure**: components/, pages/, services/, hooks/, context/, assets/, utils/

## Backend API Base URL
```
http://localhost:5049
```

## Core Database Models & DTOs

### FoodPost
```json
{
  "id": "uint",
  "title": "string",
  "description": "string (nullable)",
  "foodTypeId": "uint",
  "foodType": { "id": "uint", "name": "string" },
  "price": "decimal",
  "imageUrl": "string[] (array of cloudinary URLs)",
  "pickupLocation": "string",
  "quantity": "uint (total stock)",
  "quantityReserved": "uint (reserved amount)",
  "isAvailable": "bool (auto-false when quantity_reserved >= quantity)",
  "createdAt": "datetime",
  "expiryTime": "datetime",
  "providerId": "uint",
  "provider": { "id": "uint", "name": "string", "phone": "string", "city": "string" }
}
```

### User
```json
{
  "id": "uint",
  "email": "string (unique, cannot edit)",
  "passwordHash": "string",
  "name": "string (nullable, editable)",
  "phone": "string (nullable, editable)",
  "city": "string (nullable, editable)",
  "role": "string enum ['User', 'Provider'] (cannot edit)",
  "roleId": "uint",
  "createdAt": "datetime"
}
```

### Reservation
```json
{
  "id": "uint",
  "foodPostId": "uint",
  "userId": "uint",
  "quantityReserved": "uint (quantity reserved by user)",
  "status": "string enum ['Reserved', 'Picked-up', 'Cancelled']",
  "pickupCode": "string (8-char code)",
  "description": "string (nullable, user notes)",
  "reservedAt": "datetime",
  "pickedUpAt": "datetime (nullable)",
  "foodPost": { "FoodPost object" },
  "user": { "User object" }
}
```

### SavedPost
```json
{
  "id": "uint",
  "userId": "uint",
  "foodPostId": "uint",
  "savedAt": "datetime",
  "foodPost": { "FoodPost object" }
}
```

## Critical Feature: Quantity Management
- **Stock Tracking**: Each food post has total `quantity` and `quantityReserved` amount
- **Availability**: Post auto-marked unavailable when `quantityReserved >= quantity`
- **Reservation**: User specifies quantity when reserving (validated against available stock)
- **Cancellation**: When cancelled, quantity restored and post becomes available if stock remains
- **Error Messages**: Clear feedback: "Not enough quantity available. You requested X but only Y items available."

## API Endpoints

### Authentication
- `POST /api/auth/register` - { email, password, name } ? { token, user }
- `POST /api/auth/login` - { email, password } ? { token, user }
- `POST /api/auth/complete-profile` - { phone, city, role } ? user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile (name, phone, city only)

### Food Posts
- `GET /api/foodposts` - Get all posts (filters: location, foodType, minPrice, maxPrice, search)
- `GET /api/foodposts/{id}` - Get single post
- `POST /api/foodposts` - Create post (Provider only)
- `PUT /api/foodposts/{id}` - Edit post (Provider only)
- `DELETE /api/foodposts/{id}` - Delete post (Provider only)

### Reservations
- `POST /api/reservations` - Create reservation { foodPostId, quantityReserved, description }
- `GET /api/reservations` - Get user's reservations (filters: status, dateFilter)
- `GET /api/reservations/{id}` - Get single reservation
- `PUT /api/reservations/{id}` - Update status (Provider) or notes (User)
- `DELETE /api/reservations/{id}` - Cancel reservation

### Saved Posts
- `POST /api/savedposts/{foodPostId}` - Save post
- `DELETE /api/savedposts/{foodPostId}` - Unsave post
- `GET /api/savedposts` - Get user's saved posts

### AI Chatbot
- `POST /api/ai/ask` - { message } ? { response }

### Other
- `GET /api/foodtypes` - Get all food types

## Page Structure & Features

### Public Pages
**Login** (`/login`)
- Email/Password form with error handling
- Link to register

**Register** (`/register`)
- Email/Password form
- Email validation
- Link to login

**Onboarding** (`/onboarding`)
- Phone, City inputs (required)
- Role selection: "I'm a Food Consumer" / "I'm a Food Provider"
- Submit & redirect to appropriate dashboard

### Consumer (User) Pages

**Dashboard/Home** (`/user/dashboard`)
- Grid of available food posts
- Each card shows: image, title, provider, price, quantity available, expiry time
- Search & filter: by type, location, price range
- Actions per post: "Save" button, "Reserve" button
- Reserve modal: input quantity with validation, notes optional, confirmation

**Reservations** (`/user/reservations`)
- Table/Cards with columns: Post Title, Quantity, Status, Pickup Code, Reserved Date
- Filter by status: Reserved, Picked-up, Cancelled
- Copy pickup code button
- Cancel button per reservation with confirmation modal
- Show available quantity when cancelling

**Saved Posts** (`/user/saved`)
- Grid/List of saved posts
- Unsave button per post
- Can reserve directly from here

**Profile** (`/user/profile`)
- Display: Email (disabled), Name, Phone, City, Role (disabled)
- Editable: Name, Phone, City
- Save changes button with loading state
- Logout button

**AI Chatbot** (Sidebar/Modal, accessible from all pages)
- Message history with scrolling
- User messages on right (green), AI responses on left (gray)
- Input field with send button
- Example prompts displayed initially ("Reserve 2 pizzas", "Show my reservations", etc.)
- Typing indicator when waiting for AI response
- Support for markdown in AI responses

### Provider Pages

**Dashboard** (`/provider/dashboard`)
- Stats cards: Total Reservations This Month, Picked-up Reservations, Total Customers, Total Posts, Total Food Types
- Bar/Line chart: Most reserved food posts
- Recent activity table

**My Posts** (`/provider/posts`)
- Table with columns: Title, Type, Price, Total Quantity, Quantity Reserved, Status (Available/Expired), Created Date
- Filters: By food type, By expiry (Expired/Not Expired), By date range
- Search by title
- Actions per row: Edit, Delete, View Reservations
- Create new post button ? Opens form modal

**Post Form Modal**
- Fields: Title, Description, Food Type (dropdown), Price, Quantity, Pickup Location, Expiry Date/Time
- Image upload: Multiple images selector
- Upload to Cloudinary & preview
- Delete option for each image
- Submit button for new or edit mode
- Shows validation errors

**Post Reservations** (`/provider/posts/{postId}/reservations`)
- Table: Customer Name, Phone, Quantity, Status, Pickup Code, Reserved Date
- Filter by status
- Change Status dropdown per row with modal confirmation
- Status flow: Reserved ? Picked-up or Cancelled

**Profile** (`/provider/profile`)
- Same as User profile but labeled as "Food Provider"
- Display: Email (disabled), Name, Phone, City, Role (disabled, shows "Food Provider")
- Editable: Name, Phone, City
- Logout button

## Image Upload Flow
1. User selects image files from device
2. Upload to Cloudinary (use upload preset)
3. Receive secure URLs back
4. Display as preview before submission
5. Include URLs in CreateFoodPostDto
6. On display, load from Cloudinary URLs

## AI Chatbot Integration

### Available Functions (Based on Your GroqAI Service)

**USERS can:**
- "Search for pizzas" / "Show food under $15" / "Show me food in Downtown"
- "Save this post" / "Unsave this post"
- "Reserve 2 margherita pizzas" (with quantity)
- "Cancel my pizza reservation"
- "Show my reservations"
- "Update my reservation notes"

**PROVIDERS can:**
- "Show reservations for my pizza post"
- "Change order #123 to picked up"
- "Show all my posts"

## Design System

**Colors:**
- Primary Green: #10B981 (eco-friendly)
- Secondary Orange: #F59E0B (actions)
- Error Red: #EF4444
- Success Green: #10B981
- Info Blue: #3B82F6
- Background: #FFFFFF, #F3F4F6
- Text: #1F2937 (dark), #6B7280 (medium)

**Typography:**
- Headings: Inter/Poppins bold
- Body: Inter/Poppins regular
- Codes: Fira Code monospace

**Spacing:** Consistent 8px grid
**Radius:** 8px rounded corners
**Responsive:** Mobile-first (sm 640px, md 768px, lg 1024px, xl 1280px)

## File Structure
```
src/
??? pages/
?   ??? auth/
?   ?   ??? LoginPage.tsx
?   ?   ??? RegisterPage.tsx
?   ?   ??? OnboardingPage.tsx
?   ??? user/
?   ?   ??? DashboardPage.tsx
?   ?   ??? ReservationsPage.tsx
?   ?   ??? SavedPostsPage.tsx
?   ?   ??? ProfilePage.tsx
?   ??? provider/
?   ?   ??? DashboardPage.tsx
?   ?   ??? PostsPage.tsx
?   ?   ??? PostReservationsPage.tsx
?   ?   ??? ProfilePage.tsx
?   ??? NotFoundPage.tsx
??? components/
?   ??? layout/
? ?   ??? Sidebar.tsx
?   ?   ??? Header.tsx
?   ?   ??? MainLayout.tsx
?   ??? forms/
?   ?   ??? LoginForm.tsx
?   ?   ??? FoodPostForm.tsx
?   ?   ??? ReservationForm.tsx
?   ??? common/
?   ?   ??? FoodPostCard.tsx
?   ?   ??? StatsCard.tsx
?   ?   ??? LoadingSpinner.tsx
?   ??? chatbot/
?   ?   ??? ChatWidget.tsx
?   ?   ??? ChatMessage.tsx
?   ??? modals/
?       ??? ConfirmDialog.tsx
?       ??? ReservationModal.tsx
??? services/
?   ??? api.ts
?   ??? auth.ts
?   ??? foodposts.ts
?   ??? reservations.ts
?   ??? ai.ts
??? context/
?   ??? AuthContext.tsx
??? hooks/
?   ??? useAuth.ts
?   ??? useApi.ts
??? types/
?   ??? index.ts
??? utils/
?   ??? validation.ts
?   ??? formatters.ts
??? assets/

## Must-Have Features
? Complete auth flow (login, register, onboarding)
? Role-based page routing & UI
? Food post CRUD for providers
? Reservation creation with quantity validation
? Reservation cancellation with quantity restoration
? Saved posts functionality
? User profile editing
? AI chatbot integration
? Image upload to Cloudinary
? Responsive design for all devices
? Toast notifications for actions
? Loading & error states
? Form validation

## Code Quality Requirements
- Clean, readable TypeScript code
- Reusable components (DRY principle)
- Proper error handling & validation
- Loading states for all async operations
- Accessibility (a11y) considerations
- Mobile-first responsive design
- Performance optimized (lazy loading, memoization)
- Well-structured file organization
- Environment variables for sensitive config

## Environment Variables
```
VITE_API_BASE_URL=http://localhost:5049
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

## Generate This Complete App
Include all pages, components, services, hooks, context, styles, and utilities. Make the app production-ready, fully functional with the backend API, and beautiful with modern design. Ensure all data flows work correctly (food post creation with images, reservations with quantity tracking, cancellations with restoration, etc.).
