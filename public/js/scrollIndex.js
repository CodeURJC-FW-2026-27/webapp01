let page = 2;

document.addEventListener('DOMContentLoaded', () => {
   const loadMoreElement = document.getElementById('loadMoreElement');
   const dishesElements = document.getElementById('dishes');
   const loadingSpinner = document.getElementById('loadingSpinner');
   let isLoading = false;


   const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || isLoading) {
         return;
      }

      isLoading = true;
      const category = document.getElementsByClassName('is-active')[0]?.getAttribute('value') || '';
      const searchTerm = document.getElementById('searchTerm')?.value || '';
      const filter = category || searchTerm;

      const params = new URLSearchParams({
         page: String(page),
         filter
      });
      
      try {
         const responseHasMore = await fetch(`/indexHasMore?${params}`);
         if (!responseHasMore.ok) {
            throw new Error('No se pudo comprobar si hay más platos.');
         }

         const hasMore = await responseHasMore.json();

         if (!hasMore) {
            observer.unobserve(loadMoreElement); 
            return;
         }

         loadingSpinner.hidden = false;
         const responseDishes = await fetch(`/scrollIndex?${params}`);
         if (!responseDishes.ok) {
            throw new Error('No se pudieron cargar más platos.');
         }

         const dishesHTML = await responseDishes.text();
         dishesElements.innerHTML += dishesHTML;
         page++;

      } catch (error) {
         console.error(error);
         alert('Ocurrió un error al cargar más platos. Por favor, inténtalo de nuevo más tarde.');

      } finally {
         loadingSpinner.hidden = true;
         isLoading = false;
      }
   });

   observer.observe(loadMoreElement);
});

