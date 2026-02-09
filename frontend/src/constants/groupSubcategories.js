export const GROUP_SUBCATEGORIES = {
  sports: [
    { key: "football", label: "Football" },
    { key: "cricket", label: "Cricket" },
    { key: "badminton", label: "Badminton" },
    { key: "basketball", label: "Basketball" },
    { key: "tennis", label: "Tennis" },
    { key: "volleyball", label: "Volleyball" },
    { key: "running", label: "Running" },
  ],
  fitness: [
    { key: "gym", label: "Gym" },
    { key: "yoga", label: "Yoga" },
    { key: "cycling", label: "Cycling" },
    { key: "hiit", label: "HIIT" },
  ],
  social: [
    { key: "volunteering", label: "Volunteering" },
    { key: "cleanup", label: "Clean-up drive" },
    { key: "bookclub", label: "Book club" },
    { key: "coffee", label: "Coffee meetup" },
  ],
};

export function getDefaultSubcategory(categoryKey) {
  const list = GROUP_SUBCATEGORIES?.[categoryKey];
  return Array.isArray(list) && list.length > 0 ? list[0].key : "general";
}
