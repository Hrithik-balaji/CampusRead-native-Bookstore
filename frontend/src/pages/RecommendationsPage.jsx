import { useAuth } from '../context/AuthContext';
import useRecommendations from '../hooks/useRecommendations';
import RecommendationStrip from '../components/RecommendationStrip';
import Badge from '../components/ui/Badge';
import './RecommendationsPage.css';

const RecommendationsPage = () => {
    const { userInfo } = useAuth();

    const personalRec = useRecommendations(
        userInfo ? '/recommendations/me' : '/recommendations/trending',
        { limit: 12 }
    );

    const trendingRec = useRecommendations('/recommendations/trending', { limit: 12 });

    const facultyRec = useRecommendations('/faculty-recommendations', {});

    return (
        <div className="rec-page">
            <div className="container">
                {/* Hero */}
                <header className="rec-page-header">
                    <Badge variant="gold">Discovery Engine</Badge>
                    <h1 className="text-gradient">Your Reading Universe</h1>
                    <p className="subtitle-elite">
                        {userInfo
                            ? `Curated recommendations powered by your academic history, ${userInfo.name.split(' ')[0]}.`
                            : 'Discover the best academic titles. Log in for personalized picks.'}
                    </p>
                </header>

                {/* Personalized / Trending */}
                <div className="rec-page-section">
                    <RecommendationStrip
                        title={userInfo ? 'Picked for You' : 'Trending Now'}
                        books={personalRec.books}
                        source={personalRec.source}
                        loading={personalRec.loading}
                        error={personalRec.error}
                        maxVisible={12}
                        showReasons={!!userInfo}
                    />
                </div>

                {/* Trending (when logged in, show separately) */}
                {userInfo && (
                    <div className="rec-page-section">
                        <RecommendationStrip
                            title="Trending Across the Platform"
                            books={trendingRec.books}
                            source={trendingRec.source}
                            loading={trendingRec.loading}
                            error={trendingRec.error}
                            maxVisible={6}
                        />
                    </div>
                )}

                {/* Faculty Picks section */}
                {facultyRec.books?.length > 0 && (
                    <div className="rec-page-section">
                        <h2 className="rec-page-sec-title">Faculty Endorsed</h2>
                        <p className="rec-page-sec-sub">Books curated by your professors and academic staff.</p>
                        <div className="faculty-recs-list">
                            {facultyRec.books.slice(0, 4).map(rec => (
                                <div key={rec._id} className="faculty-rec-block">
                                    <div className="faculty-rec-head">
                                        <div className="faculty-avatar">{rec.facultyName?.charAt(0) || 'F'}</div>
                                        <div>
                                            <span className="faculty-name">{rec.facultyName}</span>
                                            <span className="faculty-dept">{rec.designation} · {rec.department}</span>
                                        </div>
                                        {rec.courseCode && <Badge variant="info">{rec.courseCode}</Badge>}
                                    </div>
                                    {rec.note && <p className="faculty-note">"{rec.note}"</p>}
                                    <RecommendationStrip
                                        books={(rec.books || []).map(b => ({ ...b, _reasons: ['Faculty Pick'] }))}
                                        source="faculty-picks"
                                        loading={false}
                                        maxVisible={4}
                                        showReasons={true}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecommendationsPage;
