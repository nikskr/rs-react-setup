import { Link } from '@tanstack/react-router';

type PaginationProps = {
  page: number;
  pages: number;
};

const Pagination = ({ page, pages }: PaginationProps) => {
  if (pages < 1) {
    return null;
  }

  const isFirstPage = page <= 1;
  const isLastPage = page >= pages;

  return (
    <nav className="flex gap-2 justify-center items-center mx-6 my-4" aria-label="Pagination">
      <Link
        className="inline-flex items-center justify-center px-2 py-1 border rounded-lg border-solid hover:text-(--text-hover) hover:border-(--border-hover)"
        to="."
        search={(prev) => ({ ...prev, page: page - 1 })}
        disabled={isFirstPage}
      >
        Prev
      </Link>
      <div>
        Page {page} of {pages}
      </div>
      <Link
        className="inline-flex items-center justify-center px-2 py-1 border rounded-lg border-solid hover:text-(--text-hover) hover:border-(--border-hover)"
        to="."
        search={(prev) => ({ ...prev, page: page + 1 })}
        disabled={isLastPage}
      >
        Next
      </Link>
    </nav>
  );
};

export default Pagination;
