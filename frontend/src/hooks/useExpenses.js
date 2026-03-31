// src/hooks/useExpenses.js
import { useState, useEffect, useCallback } from 'react';
import { expensesAPI, incomeAPI, budgetAPI, goalsAPI, dashboardAPI, reportsAPI } from '../utils/api';
import toast from 'react-hot-toast';

// Generic fetch hook
const useFetch = (fetchFn, deps = []) => {
  const [data, setData]     = useState(null);
  const [loading, setLoad]  = useState(true);
  const [error, setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoad(true);
    setError(null);
    try {
      const res = await fetchFn();
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong');
    } finally {
      setLoad(false);
    }
  }, deps); // eslint-disable-line

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
};

// Dashboard summary
export const useDashboard = (month, year, refreshKey) => {
  return useFetch(() => dashboardAPI.get({ month, year }), [month, year, refreshKey]);
};

// Expenses list with filters
export const useExpenses = (params, refreshKey) => {
  const [data, setData]     = useState([]);
  const [loading, setLoad]  = useState(true);
  const [pagination, setPagination] = useState({});

  const fetch = useCallback(async () => {
    setLoad(true);
    try {
      const res = await expensesAPI.list(params);
      setData(res.data.data);
      setPagination(res.data.pagination);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load expenses');
    } finally {
      setLoad(false);
    }
  }, [JSON.stringify(params), refreshKey]); // eslint-disable-line

  useEffect(() => { fetch(); }, [fetch]);

  const remove = async (id) => {
    try {
      await expensesAPI.delete(id);
      setData(prev => prev.filter(e => e._id !== id));
      toast.success('Expense deleted');
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return { data, loading, pagination, refetch: fetch, remove };
};

// Income
export const useIncome = (params, refreshKey) => {
  const [data, setData]    = useState([]);
  const [total, setTotal]  = useState(0);
  const [loading, setLoad] = useState(true);

  const fetch = useCallback(async () => {
    setLoad(true);
    try {
      const res = await incomeAPI.list(params);
      setData(res.data.data);
      setTotal(res.data.total);
    } catch (e) {
      toast.error('Failed to load income');
    } finally {
      setLoad(false);
    }
  }, [JSON.stringify(params), refreshKey]); // eslint-disable-line

  useEffect(() => { fetch(); }, [fetch]);

  const remove = async (id) => {
    try {
      await incomeAPI.delete(id);
      setData(prev => prev.filter(i => i._id !== id));
      toast.success('Income deleted');
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return { data, total, loading, refetch: fetch, remove };
};

// Budget
export const useBudget = (month, year, refreshKey) => {
  return useFetch(() => budgetAPI.get({ month, year }), [month, year, refreshKey]);
};

// Goals
export const useGoals = (refreshKey) => {
  return useFetch(() => goalsAPI.list(), [refreshKey]);
};

// Yearly report
export const useYearlyReport = (year, refreshKey) => {
  return useFetch(() => reportsAPI.yearly({ year }), [year, refreshKey]);
};

// Category summary
export const useCategorySummary = (month, year, refreshKey) => {
  return useFetch(() => expensesAPI.summary({ month, year }), [month, year, refreshKey]);
};
