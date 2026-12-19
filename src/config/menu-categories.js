export const MENU_CATEGORIES = [
    { value: 'Drinks', label: 'Drinks' },
    { value: 'Starters', label: 'Starters' },
    { value: 'Main Courses', label: 'Main Courses' },
    { value: 'Side Dishes', label: 'Side Dishes' },
    { value: 'Desserts', label: 'Desserts / Breakfast' }
];

export function getMenuCategories(activeCategory) {
   // This function iterates over every category in MENU_CATEGORIES
   // and creates a new array of objects based on the categories.
    return MENU_CATEGORIES.map(({ value, label }) => ({
        value,
        label,
        active: value === activeCategory,
        url: value === activeCategory
            ? '/#menu'
            : `/categoryFilter?category=${encodeURIComponent(value)}#menu`
    }));
}