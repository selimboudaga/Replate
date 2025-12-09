namespace FoodFinderAPI.Dtos
{
    public class UpdateReservationDto
    {
        public string? Status { get; set; }
        public string? Description { get; set; }  // Add this
        public DateTime? PickedUpAt { get; set; }
    }
}
