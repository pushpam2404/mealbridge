import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | MealBridge` : 'MealBridge: surplus food from kitchens to NGOs';
  }, [title]);
}
