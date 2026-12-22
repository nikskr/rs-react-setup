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
    <nav aria-label="Pagination">
      <Link to="." search={(prev) => ({ ...prev, page: page - 1 })} disabled={isFirstPage}>
        Prev
      </Link>
      <div>
        Page {page} of {pages}
      </div>
      <Link to="." search={(prev) => ({ ...prev, page: page + 1 })} disabled={isLastPage}>
        Next
      </Link>
    </nav>
  );
};

export default Pagination;
