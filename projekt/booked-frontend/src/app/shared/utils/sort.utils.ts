import { SortOption } from '../../interfaces/shared/sort-option';

export function sortData<T>(items: T[], sortOption: SortOption<T> | null): T[] {
  if (!sortOption || items.length === 0) {
    return items;
  }

  return [...items].sort((a, b) => {
    const valA = a[sortOption.field];
    const valB = b[sortOption.field];

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * sortOption.order;
    }

    const strA = String(valA).toLowerCase();
    const strB = String(valB).toLowerCase();

    if (strA < strB) {
      return -1 * sortOption.order;
    }

    if (strA > strB) {
      return 1 * sortOption.order;
    }

    return 0;
  });
}
