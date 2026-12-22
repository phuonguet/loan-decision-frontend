import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook để quản lý danh sách đơn vay với pagination và filtering.
 * 
 * @param {Function} fetchFn - API function để gọi (e.g., loanApi.getAllLoans)
 * @param {Object} defaultParams - Tham số mặc định cho filter/pagination
 * @returns {Object} { data, loading, error, pagination, refetch, setFilter, handleTableChange }
 */
const useLoanList = (fetchFn, defaultParams = {}) => {
  // ── state ──────────────────────────────────────────────────────────────────
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  // Lưu trữ các filter params hiện tại
  const [filters, setFilters] = useState(defaultParams);

  // ── fetch function ─────────────────────────────────────────────────────────

  /**
   * Thực hiện fetch dữ liệu với params hiện tại.
   * Params được truyền vào fetchFn có dạng: { page, size, ...filters }
   * - page: 0-indexed (Spring Boot pagination)
   * - size: pageSize
   * Response từ backend có dạng: { content: [], totalElements: number, ... }
   */
  const fetchData = useCallback(
    async (currentPage, currentFilters) => {
      setLoading(true);
      setError(null);

      try {
        const params = {
          page: currentPage - 1, // Convert 1-indexed to 0-indexed
          size: pagination.pageSize,
          ...currentFilters,
        };

        const response = await fetchFn(params);
        const responseData = response.data;

        // Support both paginated { content: [...], totalElements: number } 
        // and plain array responses
        if (Array.isArray(responseData)) {
          setData(responseData);
          setPagination((prev) => ({
            ...prev,
            current: currentPage,
            total: responseData.length,
          }));
        } else {
          setData(responseData?.content ?? []);
          setPagination((prev) => ({
            ...prev,
            current: currentPage,
            total: responseData?.totalElements ?? 0,
          }));
        }
      } catch (err) {
        setError(err);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, pagination.pageSize]
  );

  // ── exposed functions ──────────────────────────────────────────────────────

  /**
   * Re-run fetch với current params (pagination + filters)
   */
  const refetch = useCallback(() => {
    fetchData(pagination.current, filters);
  }, [fetchData, pagination.current, filters]);

  /**
   * Update filter params và reset về page 1, sau đó refetch
   * @param {Object} newFilters - Filter params mới
   */
  const setFilter = useCallback(
    (newFilters) => {
      setFilters(newFilters);
      setPagination((prev) => ({ ...prev, current: 1 }));
      fetchData(1, newFilters);
    },
    [fetchData]
  );

  /**
   * Ant Design Table's onChange handler.
   * Nhận pagination object với current (1-indexed) và pageSize,
   * convert sang 0-indexed page cho API call.
   * 
   * @param {Object} paginationObj - Ant Design pagination object
   * @param {Object} filtersObj - Ant Design filters object (unused)
   * @param {Object} sorter - Ant Design sorter object (unused)
   */
  const handleTableChange = useCallback(
    (paginationObj, filtersObj, sorter) => {
      const newPage = paginationObj.current;
      const newPageSize = paginationObj.pageSize;

      // If pageSize changed, reset to page 1
      if (newPageSize !== pagination.pageSize) {
        setPagination((prev) => ({
          ...prev,
          current: 1,
          pageSize: newPageSize,
        }));
        fetchData(1, filters);
      } else {
        setPagination((prev) => ({
          ...prev,
          current: newPage,
        }));
        fetchData(newPage, filters);
      }
    },
    [fetchData, filters, pagination.pageSize]
  );

  // ── initial load ───────────────────────────────────────────────────────────

  useEffect(() => {
    fetchData(pagination.current, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // ── return ─────────────────────────────────────────────────────────────────

  return {
    data,
    loading,
    error,
    pagination,
    refetch,
    setFilter,
    handleTableChange,
  };
};

export default useLoanList;
