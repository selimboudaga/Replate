namespace FoodFinderAPI.Dtos
{

    public class SavedPostDto
    {
        public uint Id { get; set; }
        public uint FoodPostId { get; set; }
        public uint UserId { get; set; }
        public DateTime SavedAt { get; set; }
    }
}
