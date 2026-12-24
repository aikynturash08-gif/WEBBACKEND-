document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.delete-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (!window.confirm('Delete this vacancy?')) {
        e.preventDefault();
      }
    });
  });
});
