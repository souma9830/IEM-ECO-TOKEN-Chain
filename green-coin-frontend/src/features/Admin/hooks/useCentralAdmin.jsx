import { useQuery } from '@tanstack/react-query';
import { getAllPanchayats, getOverallStats, getAllDustbins } from '../services/central.service';

const useCentralAdmin = () => {
    const statsQuery = useQuery({
        queryKey: ["centralStats"],
        queryFn: getOverallStats,
    });

    const panchayatsQuery = useQuery({
        queryKey: ["centralPanchayats"],
        queryFn: getAllPanchayats,
    });

    const dustbinsQuery = useQuery({
        queryKey: ["centralDustbins"],
        queryFn: getAllDustbins,
    });

    const isLoading = statsQuery.isLoading || panchayatsQuery.isLoading || dustbinsQuery.isLoading;

    return {
        stats: statsQuery.data?.data,
        panchayats: panchayatsQuery.data?.panchayats || [],
        dustbins: dustbinsQuery.data?.dustbins || [],
        isLoading,
        refetchAll: () => {
            statsQuery.refetch();
            panchayatsQuery.refetch();
            dustbinsQuery.refetch();
        }
    };
};

export default useCentralAdmin;
