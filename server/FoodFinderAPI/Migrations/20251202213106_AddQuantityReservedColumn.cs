using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FoodFinderAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddQuantityReservedColumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Add QuantityReserved to food_posts if it doesn't exist
            migrationBuilder.AddColumn<uint>(
                name: "QuantityReserved",
                table: "food_posts",
                type: "int unsigned",
                nullable: false,
                defaultValue: 0u);

            // Add Quantity to food_posts if it doesn't exist
            migrationBuilder.AddColumn<uint>(
                name: "Quantity",
                table: "food_posts",
                type: "int unsigned",
                nullable: false,
                defaultValue: 1u);

            // Add QuantityReserved to reservations if it doesn't exist
            migrationBuilder.AddColumn<uint>(
                name: "QuantityReserved",
                table: "reservations",
                type: "int unsigned",
                nullable: false,
                defaultValue: 1u);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QuantityReserved",
                table: "food_posts");

            migrationBuilder.DropColumn(
                name: "Quantity",
                table: "food_posts");

            migrationBuilder.DropColumn(
                name: "QuantityReserved",
                table: "reservations");
        }
    }
}