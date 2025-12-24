import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import ExamCard from '@components/exam/ExamCard';
import Loader from '@components/common/Loader';
import { examService } from '@services/exam.service';
import { useUIStore } from '@store/uiStore';

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    search: '',
  });
  
  const { showNotification } = useUIStore();

  useEffect(() => {
    loadExams();
  }, [filters]);

  const loadExams = async () => {
    try {
      setLoading(true);
      const response = await examService.getAllExams(filters);
      setExams(response.data || []);
    } catch (error) {
      showNotification('error', 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Available Exams</h1>
          <p className="text-dark-400">Choose an exam to test your knowledge</p>
        </div>

        {/* Filters */}
        <div className="bg-dark-900 border border-dark-800 rounded-xl p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
              <input
                type="text"
                placeholder="Search exams..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
            </div>

            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500 transition-colors"
            >
              <option value="">All Categories</option>
              <option value="programming">Programming</option>
              <option value="mathematics">Mathematics</option>
              <option value="science">Science</option>
              <option value="general">General Knowledge</option>
            </select>

            <select
              value={filters.difficulty}
              onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              className="px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white focus:outline-none focus:border-primary-500 transition-colors"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Exams Grid */}
        {loading ? (
          <Loader message="Loading exams..." />
        ) : exams.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => (
              <ExamCard key={exam._id} exam={exam} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Filter className="w-16 h-16 text-dark-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No exams found</h3>
            <p className="text-dark-500">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
