import { useState } from 'react';

const usePagination = (initialLimit = 10) => {
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [total, setTotal] = useState(0);

  const totalPages = Math.ceil(total / limit);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const reset = () => setPage(1);

  return {
    page,
    limit,
    total,
    totalPages,
    setTotal,
    handlePageChange,
    reset
  };
};

export default usePagination;
