// Reusable pagination component — demonstrates props, conditional rendering, lists+keys
function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  // Build array of page numbers
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <nav aria-label="Page navigation">
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
          >
            Previous
          </button>
        </li>

        {pageNumbers.map((num) => (
          <li key={num} className={`page-item ${page === num ? 'active' : ''}`}>
            <button className="page-link" onClick={() => onPageChange(num)}>
              {num}
            </button>
          </li>
        ))}

        <li className={`page-item ${page === pages ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(page + 1)}
            disabled={page === pages}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Pagination;
