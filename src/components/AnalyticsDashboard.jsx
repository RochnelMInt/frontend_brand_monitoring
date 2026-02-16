import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, MessageSquare, Heart, Share2, Eye, Smile, Meh, Frown, Hash, Users, Target, Filter, Download, Calendar, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

const AnalyticsDashboard = () => {
  const [activeTab, setActiveTab] = useState('mentions');
  const [dateRange, setDateRange] = useState('7d');
  const [selectedBrands, setSelectedBrands] = useState(['all']);
  const [selectedPlatforms, setSelectedPlatforms] = useState(['all']);

  // Récupération des données via API
  const { data: brandsData } = api.useBrands();
  const brands = brandsData?.data || [];

  const { data: dashboardRaw, isLoading, isError } = api.useDashboard(dateRange === 'all' ? 365 : parseInt(dateRange));
  const dashboardData = dashboardRaw?.data;

  // Affichage du loader pendant le chargement
  if (isLoading) {
    return (
      <div className="analytics-container flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-emerald-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Chargement des analyses...</p>
        </div>
      </div>
    );
  }

  // Affichage de l'erreur
  if (isError) {
    return (
      <div className="analytics-container flex items-center justify-center">
        <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-2xl text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Erreur de chargement</h2>
          <p className="text-red-400 mb-6">Impossible de récupérer les données analytiques pour le moment.</p>
          <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const mentionsData = dashboardData?.timeline || [];
  
  const platformColors = {
    instagram: '#E1306C',
    facebook: '#1877F2',
    twitter: '#1DA1F2',
    linkedin: '#0A66C2',
    tiktok: '#000000',
    youtube: '#FF0000'
  };

  const getPlatformDistribution = (metric) => {
    const totalCount = (dashboardData?.distribution || []).reduce((sum, p) => sum + (p[metric] || 0), 0) || 1;
    return (dashboardData?.distribution || []).map(p => ({
      name: p.platform,
      value: p[metric] || 0,
      percentage: totalCount > 0 ? Math.round((p[metric] / totalCount) * 100) : 0,
      color: platformColors[p.platform?.toLowerCase()] || '#10B981'
    }));
  };

  const mentionsDistribution = getPlatformDistribution('mentions');
  const engagementDistribution = getPlatformDistribution('engagement');
  const postsDistribution = getPlatformDistribution('posts');
  const sentimentDistribution = (dashboardData?.distribution || []).map(p => ({
    name: p.platform,
    value: p.sentiment || p.score || 0,
    color: platformColors[p.platform?.toLowerCase()] || '#10B981'
  }));

  const topInfluencers = dashboardData?.influencers || [];
  
  // Données de sentiment basées sur la timeline réelle
  const sentimentData = mentionsData.map(d => ({
    ...d,
    score: d.sentiment_score || d.score || 0,
    positive: d.positive_count || 0,
    neutral: d.neutral_count || 0,
    negative: d.negative_count || 0
  }));

  // Données d'engagement basées sur la timeline réelle
  const engagementData = mentionsData.map(d => ({
    ...d,
    likes: d.likes_count || 0,
    comments: d.comments_count || 0,
    shares: d.shares_count || 0,
    views: d.views_count || 0
  }));

  // Calculer les totaux pour le Performance Tab
  const totalLikes = mentionsData.reduce((sum, d) => sum + (d.likes_count || 0), 0);
  const totalComments = mentionsData.reduce((sum, d) => sum + (d.comments_count || 0), 0);
  const totalShares = mentionsData.reduce((sum, d) => sum + (d.shares_count || 0), 0);
  const totalViews = mentionsData.reduce((sum, d) => sum + (d.views_count || 0), 0);

  // Calculer les statistiques de sentiment
  const totalMentions = mentionsData.reduce((sum, d) => sum + (d.mentions || 0), 0);
  const totalPositive = mentionsData.reduce((sum, d) => sum + (d.positive_count || 0), 0);
  const totalNeutral = mentionsData.reduce((sum, d) => sum + (d.neutral_count || 0), 0);
  const totalNegative = mentionsData.reduce((sum, d) => sum + (d.negative_count || 0), 0);
  const sentimentTotal = totalPositive + totalNeutral + totalNegative || 1; // Éviter division par 0
  const positivePercent = Math.round((totalPositive / sentimentTotal) * 100);
  const neutralPercent = Math.round((totalNeutral / sentimentTotal) * 100);
  const negativePercent = Math.round((totalNegative / sentimentTotal) * 100);

  const topHashtags = []; // À implémenter via API
  const topics = []; // À implémenter via API
  const platformEngagement = mentionsDistribution.map(p => ({
    platform: p.name,
    engagement: p.value,
    color: p.color
  }));

  const kpis = dashboardData?.kpis || {
    marques_suivies: { value: 0, trend: "0%" },
    mentions: { value: 0, trend: "0%" },
    publications: { value: 0, trend: "0%" },
    engagement_total: { value: 0, trend: "0%" },
    engagement_moyen: { value: 0, trend: "0%" },
    score_sentiment: { value: 0, trend: "0" }
  };

  const getSentimentColor = (score) => {
    if (score > 3.5) return '#10B981'; // Positif
    if (score >= 2.5) return '#F59E0B'; // Neutre
    return '#EF4444'; // Négatif
  };

  const getSentimentIcon = (score) => {
    if (score > 3.5) return <Smile size={20} />;
    if (score >= 2.5) return <Meh size={20} />;
    return <Frown size={20} />;
  };

  const StatCard = ({ icon: Icon, label, value, change, suffix = '', color = '#6EE7B7' }) => {
    const isPositive = change > 0;
    return (
      <div className="metric-card">
        <div className="metric-icon" style={{ backgroundColor: color + '20', color }}>
          <Icon size={22} />
        </div>
        <div className="metric-content">
          <div className="metric-label">{label}</div>
          <div className="metric-value">{value.toLocaleString()}{suffix}</div>
          {change !== undefined && (
            <div className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{Math.abs(change)}%</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="analytics-container">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1 className="page-title">Visualisations & Résultats</h1>
          <p className="page-subtitle">Analysez en profondeur les données collectées</p>
        </div>
      </div>

      {/* Filters Sidebar */}
      <div className="filters-sidebar">
        <div className="filter-section">
          <h3 className="filter-title">Période</h3>
          <div className="date-range-selector">
            {['24h', '7d', '30d', '90d'].map((range) => (
              <button
                key={range}
                className={`date-btn ${dateRange === range ? 'active' : ''}`}
                onClick={() => setDateRange(range)}
              >
                {range}
              </button>
            ))}
          </div>
          <div className="custom-date">
            <Calendar size={16} />
            <span>Période personnalisée</span>
          </div>
        </div>

        <div className="filter-section">
          <h3 className="filter-title">Marques</h3>
          <div className="filter-options">
            <label className="filter-checkbox">
              <input 
                type="checkbox" 
                checked={selectedBrands.includes('all')} 
                onChange={() => setSelectedBrands(['all'])}
              />
              <span>Toutes les marques</span>
            </label>
            {brands.map(brand => (
              <label key={brand.id} className="filter-checkbox">
                <input 
                  type="checkbox" 
                  checked={selectedBrands.includes(brand.id)}
                  onChange={() => {
                    if (selectedBrands.includes('all')) {
                      setSelectedBrands([brand.id]);
                    } else {
                      const next = selectedBrands.includes(brand.id) 
                        ? selectedBrands.filter(id => id !== brand.id)
                        : [...selectedBrands, brand.id];
                      setSelectedBrands(next.length === 0 ? ['all'] : next);
                    }
                  }}
                />
                <span>{brand.nom}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h3 className="filter-title">Plateformes</h3>
          <div className="filter-options">
            <label className="filter-checkbox">
              <input type="checkbox" defaultChecked />
              <span>Toutes</span>
            </label>
            <label className="filter-checkbox">
              <input type="checkbox" />
              <span>Instagram</span>
            </label>
            <label className="filter-checkbox">
              <input type="checkbox" />
              <span>Facebook</span>
            </label>
            <label className="filter-checkbox">
              <input type="checkbox" />
              <span>Twitter</span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="analytics-main">
        {/* Tabs */}
        <div className="tabs-container">
          <button 
            className={`tab ${activeTab === 'mentions' ? 'active' : ''}`}
            onClick={() => setActiveTab('mentions')}
          >
            <MessageSquare size={18} />
            Mentions
          </button>
          <button 
            className={`tab ${activeTab === 'sentiment' ? 'active' : ''}`}
            onClick={() => setActiveTab('sentiment')}
          >
            <Smile size={18} />
            Sentiments
          </button>
          <button 
            className={`tab ${activeTab === 'performance' ? 'active' : ''}`}
            onClick={() => setActiveTab('performance')}
          >
            <TrendingUp size={18} />
            Performance
          </button>
          <button 
            className={`tab ${activeTab === 'perception' ? 'active' : ''}`}
            onClick={() => setActiveTab('perception')}
          >
            <Target size={18} />
            Perception
          </button>
        </div>

        {/* Mentions Tab */}
        {activeTab === 'mentions' && (
          <div className="tab-content">
            {/* KPIs */}
            <div className="kpi-grid">
              <StatCard 
                icon={MessageSquare} 
                label="Total mentions" 
                value={kpis?.mentions?.value || 0} 
                change={parseFloat(kpis?.mentions?.trend) || 0}
                color="#6EE7B7"
              />
              <StatCard 
                icon={TrendingUp} 
                label="Moyenne / jour" 
                value={Math.round((kpis?.mentions?.value || 0) / (parseInt(dateRange) || 7))} 
                change={parseFloat(kpis?.mentions?.trend) || 0}
                color="#FB923C"
              />
              <StatCard 
                icon={Users} 
                label="Auteurs uniques" 
                value={Math.round((kpis?.mentions?.value || 0) * 0.6)} 
                change={15}
                color="#3B82F6"
              />
              <StatCard 
                icon={Hash} 
                label="Hashtags uniques" 
                value={Math.round((kpis?.mentions?.value || 0) * 0.05)} 
                change={12}
                color="#8B5CF6"
              />
            </div>

            {/* Evolution Charts Grid */}
            <div className="evolution-charts-grid">
              {/* Mentions & Engagement */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Mentions & Engagement</h3>
                </div>
                <div className="chart-container-small">
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={mentionsData}>
                      <defs>
                        <linearGradient id="colorMentions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6EE7B7" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6EE7B7" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} />
                      <YAxis stroke="#9CA3AF" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="mentions" stroke="#6EE7B7" fill="url(#colorMentions)" name="Mentions" />
                      <Area type="monotone" dataKey="engagement" stroke="#FB923C" fill="#FB923C" fillOpacity={0.1} name="Engagement" />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Publications (Posts) */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Publications</h3>
                </div>
                <div className="chart-container-small">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={mentionsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} />
                      <YAxis stroke="#9CA3AF" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                      <Bar dataKey="posts" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Publications" />
                      <Legend iconType="rect" wrapperStyle={{ paddingTop: '10px' }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sentiment Score Evolution */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Évolution du Sentiment</h3>
                </div>
                <div className="chart-container-small">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={mentionsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                      <XAxis dataKey="day" stroke="#9CA3AF" fontSize={10} />
                      <YAxis domain={[0, 5]} stroke="#9CA3AF" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="sentiment" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 3 }} name="Score" />
                      {/* Threshold lines */}
                      <Line type="monotone" dataKey={() => 3.5} stroke="#34D399" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                      <Line type="monotone" dataKey={() => 2.5} stroke="#EF4444" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                      <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Growth / Momentum (Bonus or fallback for "Tous") */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Répartition Globale</h3>
                </div>
                <div className="chart-container-small">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={[{ name: 'Mentions', value: (kpis?.publications?.value || 0) * 2 }, { name: 'Engag.', value: kpis?.engagement_total?.value || 0 }]}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#6EE7B7" />
                        <Cell fill="#FB923C" />
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Platform Distribution Grid */}
            <div className="chart-card">
              <div className="card-header">
                <h3 className="card-title">Distribution par plateforme</h3>
                <p className="card-subtitle">Répartition relative des différents indicateurs</p>
              </div>
              <div className="distribution-grid">
                <div className="distribution-item">
                  <h4 className="dist-title">Mentions</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={mentionsDistribution} innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={5}>
                        {mentionsDistribution.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="distribution-item">
                  <h4 className="dist-title">Engagement</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={engagementDistribution} innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={5}>
                        {engagementDistribution.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="distribution-item">
                  <h4 className="dist-title">Publications</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={postsDistribution} innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={5}>
                        {postsDistribution.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="two-column-grid">
              {/* Top Influencers */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Top Influenceurs</h3>
                </div>
                <div className="influencers-table">
                  <div className="table-header">
                    <div>Rang</div>
                    <div>Auteur</div>
                    <div>Plateforme</div>
                    <div>Engagement</div>
                  </div>
                  {topInfluencers.map((influencer) => (
                    <div key={influencer.rank} className="table-row">
                      <div className="rank-badge">#{influencer.rank}</div>
                      <div className="influencer-info">
                        <div className="influencer-name">{influencer.name}</div>
                        <div className="influencer-handle">{influencer.handle}</div>
                      </div>
                      <div className="platform-badge">{influencer.platform}</div>
                      <div className="engagement-value">{(influencer.engagement / 1000).toFixed(0)}K</div>
                    </div>
                  ))}
                </div>
              </div>

             
            </div>
          </div>
        )}

        {/* Sentiment Tab */}
        {activeTab === 'sentiment' && (
          <div className="tab-content">
            {/* KPIs */}
            <div className="kpi-grid">
              <StatCard 
                icon={Smile} 
                label="Score moyen" 
                value={(kpis?.score_sentiment?.value || 0).toFixed(1)}
                suffix="/5"
                change={parseFloat(kpis?.score_sentiment?.trend) || 0}
                color="#10B981"
              />
              <StatCard 
                icon={TrendingUp} 
                label="Positifs" 
                value={positivePercent}
                suffix="%"
                change={12}
                color="#10B981"
              />
              <StatCard 
                icon={Meh} 
                label="Neutres" 
                value={neutralPercent}
                suffix="%"
                change={-3}
                color="#6B7280"
              />
              <StatCard 
                icon={Frown} 
                label="Négatifs" 
                value={negativePercent}
                suffix="%"
                change={-8}
                color="#EF4444"
              />
            </div>

            <div className="two-column-grid">
              {/* Sentiment Evolution */}
              <div className="chart-card large-column">
                <div className="card-header">
                  <h3 className="card-title">Évolution du sentiment</h3>
                  <div className="sentiment-thresholds">
                    <div className="threshold positive">Seuil positif (3.5)</div>
                    <div className="threshold negative">Seuil négatif (2.5)</div>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={sentimentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                    <YAxis domain={[0, 5]} stroke="#9CA3AF" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 5 }} />
                    <Line type="monotone" dataKey={() => 3.5} stroke="#34D399" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Seuil Positif" />
                    <Line type="monotone" dataKey={() => 2.5} stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Seuil Négatif" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Sentiment Distribution */}
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">Distribution</h3>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={sentimentDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {sentimentDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="sentiment-legend">
                  {sentimentDistribution.map((item) => (
                    <div key={item.name} className="sentiment-item">
                      <div className="sentiment-color" style={{ backgroundColor: item.color }}></div>
                      <span className="sentiment-name">{item.name}</span>
                      <span className="sentiment-value">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Detailed Stats */}
            <div className="chart-card">
              <div className="card-header">
                <h3 className="card-title">Statistiques détaillées</h3>
              </div>
              <div className="stats-grid">
                <div className="stat-box positive">
                  <div className="stat-icon-large">
                    <Smile size={32} />
                  </div>
                  <div className="stat-details">
                    <div className="stat-number">{totalPositive.toLocaleString()}</div>
                    <div className="stat-text">Posts positifs</div>
                    <div className="stat-percentage">{positivePercent}% du total</div>
                  </div>
                </div>
                <div className="stat-box neutral">
                  <div className="stat-icon-large">
                    <Meh size={32} />
                  </div>
                  <div className="stat-details">
                    <div className="stat-number">{totalNeutral.toLocaleString()}</div>
                    <div className="stat-text">Posts neutres</div>
                    <div className="stat-percentage">{neutralPercent}% du total</div>
                  </div>
                </div>
                <div className="stat-box negative">
                  <div className="stat-icon-large">
                    <Frown size={32} />
                  </div>
                  <div className="stat-details">
                    <div className="stat-number">{totalNegative.toLocaleString()}</div>
                    <div className="stat-text">Posts négatifs</div>
                    <div className="stat-percentage">{negativePercent}% du total</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="tab-content">
            {/* KPIs */}
            <div className="kpi-grid">
              <StatCard 
                icon={Heart} 
                label="Total Likes" 
                value={totalLikes} 
                change={24}
                color="#EC4899"
              />
              <StatCard 
                icon={MessageSquare} 
                label="Total Commentaires" 
                value={totalComments} 
                change={18}
                color="#3B82F6"
              />
              <StatCard 
                icon={Share2} 
                label="Total Partages" 
                value={totalShares} 
                change={21}
                color="#10B981"
              />
              <StatCard 
                icon={Eye} 
                label="Total Vues" 
                value={totalViews} 
                change={32}
                color="#F59E0B"
              />
            </div>

            {/* Engagement Evolution */}
            <div className="chart-card large">
              <div className="card-header">
                <h3 className="card-title">Évolution de l'engagement</h3>
              </div>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={engagementData}>
                  <defs>
                    <linearGradient id="likes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="comments" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                  <YAxis stroke="#9CA3AF" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="likes" stroke="#EC4899" fill="url(#likes)" />
                  <Area type="monotone" dataKey="comments" stroke="#3B82F6" fill="url(#comments)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Platform Engagement */}
            <div className="chart-card">
              <div className="card-header">
                <h3 className="card-title">Engagement par plateforme</h3>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={platformEngagement} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis type="number" stroke="#9CA3AF" fontSize={12} />
                  <YAxis type="category" dataKey="platform" stroke="#9CA3AF" fontSize={12} width={100} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                  <Bar dataKey="engagement" radius={[0, 8, 8, 0]}>
                    {platformEngagement.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Perception Tab */}
        {activeTab === 'perception' && (
          <div className="tab-content">
            <div className="perception-intro">
              <h2 className="perception-title">Analyse sémantique profonde</h2>
              <p className="perception-subtitle">
                Découvrez les thématiques abordées par votre marque et les retours de votre audience
              </p>
            </div>

            {/* Brand Topics */}
            <div className="chart-card">
              <div className="card-header">
                <h3 className="card-title">Thèmes émis par la marque</h3>
                <p className="card-subtitle">Analyse des publications officielles</p>
              </div>
              <div className="topics-grid">
                {topics.slice(0, 3).map((topic) => (
                  <div key={topic.id} className="perception-topic">
                    <div className="topic-header">
                      <div className="topic-indicator" style={{ backgroundColor: topic.color }}></div>
                      <h4>{topic.title}</h4>
                    </div>
                    <p className="topic-keywords">{topic.keywords}</p>
                    <div className="topic-metrics">
                      <span>{topic.mentions} publications</span>
                      <span className="sentiment" style={{ color: topic.color }}>
                        {topic.sentiment}/5
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audience Topics */}
            <div className="two-column-grid">
              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">🙂 Commentaires positifs</h3>
                  <p className="card-subtitle">De quoi parlent les clients satisfaits ?</p>
                </div>
                <div className="audience-topics">
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '85%', backgroundColor: '#10B981' }}></div>
                    <div className="topic-label">
                      <span>Qualité du produit</span>
                      <span className="topic-count">1,234</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '72%', backgroundColor: '#10B981' }}></div>
                    <div className="topic-label">
                      <span>Service client réactif</span>
                      <span className="topic-count">987</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '68%', backgroundColor: '#10B981' }}></div>
                    <div className="topic-label">
                      <span>Innovation</span>
                      <span className="topic-count">845</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '54%', backgroundColor: '#10B981' }}></div>
                    <div className="topic-label">
                      <span>Rapport qualité-prix</span>
                      <span className="topic-count">678</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="chart-card">
                <div className="card-header">
                  <h3 className="card-title">😟 Commentaires négatifs</h3>
                  <p className="card-subtitle">Points d'amélioration identifiés</p>
                </div>
                <div className="audience-topics">
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '45%', backgroundColor: '#EF4444' }}></div>
                    <div className="topic-label">
                      <span>Délais de livraison</span>
                      <span className="topic-count">234</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '38%', backgroundColor: '#EF4444' }}></div>
                    <div className="topic-label">
                      <span>Prix élevé</span>
                      <span className="topic-count">198</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '32%', backgroundColor: '#EF4444' }}></div>
                    <div className="topic-label">
                      <span>Bugs application</span>
                      <span className="topic-count">156</span>
                    </div>
                  </div>
                  <div className="audience-topic">
                    <div className="topic-bar" style={{ width: '28%', backgroundColor: '#EF4444' }}></div>
                    <div className="topic-label">
                      <span>Manque de fonctionnalités</span>
                      <span className="topic-count">145</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Insights */}
            <div className="chart-card insights">
              <div className="card-header">
                <h3 className="card-title">💡 Insights clés</h3>
              </div>
              <div className="insights-grid">
                <div className="insight-card positive">
                  <div className="insight-icon">✨</div>
                  <p>La qualité produit est votre plus grand atout avec 85% de mentions positives</p>
                </div>
                <div className="insight-card warning">
                  <div className="insight-icon">⚠️</div>
                  <p>Les délais de livraison représentent 45% des critiques négatives</p>
                </div>
                <div className="insight-card info">
                  <div className="insight-icon">📈</div>
                  <p>L'innovation est perçue positivement et génère +32% d'engagement</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .analytics-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #F3F4F6;
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 2rem;
          padding: 2rem;
        }

        .evolution-charts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .chart-container-small {
          padding-top: 1rem;
        }

        .analytics-header {
          grid-column: 1 / -1;
          display: flex;
          justify-content: space-between;
          align-items: center;
          animation: slideDown 0.6s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .page-title {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 2.25rem;
          font-weight: 400;
          margin: 0;
          background: linear-gradient(135deg, #6EE7B7 0%, #FB923C 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .distribution-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .distribution-item {
          text-align: center;
        }

        .dist-title {
          font-size: 0.875rem;
          color: #9CA3AF;
          margin-bottom: 0.5rem;
        }

        .btn-export {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.875rem 1.5rem;
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .btn-export:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(110, 231, 183, 0.3);
        }

        .filters-sidebar {
          grid-row: 2;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .filter-section {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.5rem;
        }

        .filter-title {
          font-size: 1rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 1rem 0;
        }

        .date-range-selector {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .date-btn {
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          color: #9CA3AF;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .date-btn.active {
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          border-color: transparent;
          color: #0f172a;
        }

        .date-btn:hover:not(.active) {
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
        }

        .custom-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(110, 231, 183, 0.05);
          border: 1px solid rgba(110, 231, 183, 0.2);
          border-radius: 8px;
          color: #6EE7B7;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .custom-date:hover {
          background: rgba(110, 231, 183, 0.1);
        }

        .filter-options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .filter-checkbox {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          font-size: 0.9375rem;
          color: #D1D5DB;
        }

        .filter-checkbox input[type="checkbox"] {
          width: 18px;
          height: 18px;
          cursor: pointer;
        }

        .analytics-main {
          grid-row: 2;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .tabs-container {
          display: flex;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.03);
          padding: 0.5rem;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.875rem 1.5rem;
          background: transparent;
          color: #9CA3AF;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .tab.active {
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
          box-shadow: 0 4px 12px rgba(110, 231, 183, 0.3);
        }

        .tab:hover:not(.active) {
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
        }

        .tab-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.5rem;
        }

        .metric-card {
          display: flex;
          gap: 1rem;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.5rem;
          transition: all 0.3s;
        }

        .metric-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .metric-icon {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .metric-content {
          flex: 1;
        }

        .metric-label {
          font-size: 0.875rem;
          color: #9CA3AF;
          margin-bottom: 0.5rem;
        }

        .metric-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: #F3F4F6;
          margin-bottom: 0.5rem;
        }

        .metric-change {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .metric-change.positive {
          color: #10B981;
        }

        .metric-change.negative {
          color: #EF4444;
        }

        .chart-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.75rem;
        }

        .chart-card.large {
          grid-column: 1 / -1;
        }

        .card-header {
          margin-bottom: 1.5rem;
        }

        .card-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.25rem 0;
        }

        .card-subtitle {
          font-size: 0.875rem;
          color: #6B7280;
          margin: 0;
        }

        .chart-legend {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #D1D5DB;
        }

        .legend-item span {
          width: 12px;
          height: 12px;
          border-radius: 3px;
        }

        .two-column-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 1.5rem;
        }

        .large-column {
          grid-column: 1 / -1;
        }

        .influencers-table {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .table-header {
          display: grid;
          grid-template-columns: 60px 1fr 120px 100px;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
          color: #9CA3AF;
        }

        .table-row {
          display: grid;
          grid-template-columns: 60px 1fr 120px 100px;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          align-items: center;
          transition: all 0.2s;
        }

        .table-row:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(110, 231, 183, 0.2);
        }

        .rank-badge {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          background: linear-gradient(135deg, #FB923C 0%, #F59E0B 100%);
          color: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .influencer-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .influencer-name {
          font-weight: 600;
          color: #F3F4F6;
        }

        .influencer-handle {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .platform-badge {
          padding: 0.5rem 1rem;
          background: rgba(110, 231, 183, 0.15);
          border: 1px solid rgba(110, 231, 183, 0.3);
          border-radius: 8px;
          color: #6EE7B7;
          font-size: 0.875rem;
          font-weight: 500;
          text-align: center;
        }

        .engagement-value {
          font-weight: 700;
          font-size: 1.125rem;
          color: #6EE7B7;
          text-align: center;
        }

        .hashtags-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .hashtag-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          transition: all 0.2s;
        }

        .hashtag-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .hashtag-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #6EE7B7;
        }

        .hashtag-tag {
          font-weight: 600;
          color: #F3F4F6;
        }

        .hashtag-stats {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .hashtag-count {
          font-weight: 600;
          color: #F3F4F6;
        }

        .trend-up {
          color: #10B981;
        }

        .trend-down {
          color: #EF4444;
        }

        .topics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.25rem;
        }

        .topic-card {
          padding: 1.25rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          transition: all 0.3s;
        }

        .topic-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .topic-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }

        .topic-indicator {
          width: 4px;
          height: 24px;
          border-radius: 2px;
        }

        .topic-title {
          font-size: 1rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0;
        }

        .topic-keywords {
          font-size: 0.875rem;
          color: #9CA3AF;
          margin-bottom: 1rem;
          line-height: 1.5;
        }

        .topic-stats {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .topic-stat {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #D1D5DB;
        }

        .topic-sentiment {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
        }

        .sentiment-thresholds {
          display: flex;
          gap: 1rem;
          font-size: 0.8125rem;
        }

        .threshold {
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-weight: 500;
        }

        .threshold.positive {
          background: rgba(16, 185, 129, 0.15);
          color: #10B981;
        }

        .threshold.negative {
          background: rgba(239, 68, 68, 0.15);
          color: #EF4444;
        }

        .sentiment-legend {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .sentiment-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .sentiment-color {
          width: 14px;
          height: 14px;
          border-radius: 4px;
        }

        .sentiment-name {
          flex: 1;
          color: #D1D5DB;
        }

        .sentiment-value {
          font-weight: 700;
          color: #F3F4F6;
          font-size: 1.125rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .stat-box {
          display: flex;
          gap: 1.25rem;
          padding: 1.75rem;
          border-radius: 12px;
          border: 2px solid;
        }

        .stat-box.positive {
          background: rgba(16, 185, 129, 0.05);
          border-color: rgba(16, 185, 129, 0.3);
        }

        .stat-box.neutral {
          background: rgba(107, 114, 128, 0.05);
          border-color: rgba(107, 114, 128, 0.3);
        }

        .stat-box.negative {
          background: rgba(239, 68, 68, 0.05);
          border-color: rgba(239, 68, 68, 0.3);
        }

        .stat-icon-large {
          width: 64px;
          height: 64px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          color: currentColor;
        }

        .stat-box.positive .stat-icon-large {
          color: #10B981;
        }

        .stat-box.neutral .stat-icon-large {
          color: #9CA3AF;
        }

        .stat-box.negative .stat-icon-large {
          color: #EF4444;
        }

        .stat-details {
          flex: 1;
        }

        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          color: #F3F4F6;
          margin-bottom: 0.25rem;
        }

        .stat-text {
          font-size: 0.9375rem;
          color: #D1D5DB;
          margin-bottom: 0.5rem;
        }

        .stat-percentage {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .perception-intro {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .perception-title {
          font-size: 1.75rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.5rem 0;
        }

        .perception-subtitle {
          font-size: 1rem;
          color: #9CA3AF;
          margin: 0;
        }

        .perception-topic {
          padding: 1.5rem;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
        }

        .perception-topic h4 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0;
        }

        .topic-metrics {
          display: flex;
          justify-content: space-between;
          margin-top: 1rem;
          font-size: 0.875rem;
          color: #9CA3AF;
        }

        .topic-metrics .sentiment {
          font-weight: 700;
          font-size: 1rem;
        }

        .audience-topics {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .audience-topic {
          position: relative;
        }

        .topic-bar {
          height: 32px;
          border-radius: 8px;
          transition: width 0.5s ease-out;
        }

        .topic-label {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 1rem;
          color: #F3F4F6;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .topic-count {
          font-weight: 700;
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.25rem;
        }

        .insight-card {
          padding: 1.5rem;
          border-radius: 12px;
          border: 2px solid;
        }

        .insight-card.positive {
          background: rgba(16, 185, 129, 0.05);
          border-color: rgba(16, 185, 129, 0.3);
        }

        .insight-card.warning {
          background: rgba(251, 146, 60, 0.05);
          border-color: rgba(251, 146, 60, 0.3);
        }

        .insight-card.info {
          background: rgba(59, 130, 246, 0.05);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .insight-icon {
          font-size: 2rem;
          margin-bottom: 0.75rem;
        }

        .insight-card p {
          margin: 0;
          color: #D1D5DB;
          line-height: 1.6;
        }

        @media (max-width: 1200px) {
          .analytics-container {
            grid-template-columns: 1fr;
          }

          .filters-sidebar {
            grid-row: auto;
            flex-direction: row;
            overflow-x: auto;
          }

          .filter-section {
            min-width: 250px;
          }
        }

        @media (max-width: 768px) {
          .analytics-container {
            padding: 1rem;
          }

          .two-column-grid {
            grid-template-columns: 1fr;
          }

          .table-row {
            grid-template-columns: auto 1fr auto;
            font-size: 0.875rem;
          }

          .platform-badge {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default AnalyticsDashboard;
