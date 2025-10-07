export const Pagination = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const getPageNumbers = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);

    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="px-4 flex flex-col md:flex-row justify-between items-center py-6 border-t border-b mt-4 border-[#0000001A] mb-4 gap-4">
      <div>
        <p className="text-[#717182] text-sm text-center md:text-left">
          Showing {(currentPage - 1) * itemsPerPage + 1}-
          {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}{" "}
          available cars
        </p>
      </div>
      <div className="flex justify-center gap-x-2 md:gap-x-4 flex-wrap">
        <button
          className="px-3 py-1 border border-[#0000001A] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        {pageNumbers.map((pageNum) => (
          <button
            key={pageNum}
            className={`px-3 py-1 border border-[#0000001A] rounded-lg text-sm ${
              currentPage === pageNum
                ? "bg-[#030213] text-white"
                : "hover:bg-gray-100"
            }`}
            onClick={() => onPageChange(pageNum)}
          >
            {pageNum}
          </button>
        ))}

        <button
          className="px-3 py-1 border border-[#0000001A] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};
