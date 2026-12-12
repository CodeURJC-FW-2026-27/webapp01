let page = 2;

document.addEventListener('DOMContentLoaded', () => {
   const loadMoreElement = document.getElementById('loadMoreElement');
   const dishesElements = document.getElementById('dishes');
   const loadingSpinner = document.getElementById('loadingSpinner');
   // Flag to prevent multiple simultaneous fetch requests
   let isLoading = false;


   const observer = new IntersectionObserver(async ([entry]) => {
      // If the loadMoreElement is not intersecting or if a fetch request is already in progress, do nothing
      if (!entry.isIntersecting || isLoading) {
         return;
      }

      isLoading = true;
      const category = document.getElementsByClassName('is-active')[0]?.getAttribute('value') || '';
      const searchTerm = document.getElementById('searchTerm')?.value || '';
      const filter = category || searchTerm;

      //Just append each param like is a URL behind the ? and separate each param with &. The value of each param is the value of the variable we have defined before
      const params = new URLSearchParams({
         page: String(page), //Int to String because URLSearchParams only accepts strings
         filter
      });

      try {
         const responseHasMore = await fetch(`/indexHasMore?${params}`);
         if (!responseHasMore.ok) {
            throw new Error('No se pudo comprobar si hay más platos.');
         }

         const hasMore = await responseHasMore.json();

         // Stop observing if there are no more dishes to load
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
         dishesElements.insertAdjacentHTML('beforeend', dishesHTML);
         //When all is finish page++ to load the next page when the user scrolls down again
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

