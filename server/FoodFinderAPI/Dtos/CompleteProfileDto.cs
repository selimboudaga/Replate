namespace FoodFinderAPI.Dtos
{
    public class CompleteProfileDto
    {
        public string Phone { get; set; }
        public string City { get; set; }

        // Allowed values: "User" or "Provider"
        public string Role { get; set; }
    }
}
