import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, MessageSquare, BarChart3, AlertCircle, Heart, Share2, Eye, Search, Plus, ChevronRight, Activity, Globe, Zap, Target, ArrowUp, ArrowDown, Loader2, Download } from 'lucide-react';
import { api } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('mentions');
  const [selectedDistMetric, setSelectedDistMetric] = useState('mentions');
  const [animateStats, setAnimateStats] = useState(false);

  useEffect(() => {
    setAnimateStats(true);
  }, []);

  const { data: dashboardRaw, isLoading, isError } = api.useDashboard(timeRange === 'all' ? 365 : parseInt(timeRange));
  const dashboardData = dashboardRaw?.data;

  // Mapping des données API ou fallback sur les données simulées si chargement/erreur
  const kpiData = {
    totalBrands: dashboardData?.kpis?.marques_suivies?.value || 0,
    totalPosts: dashboardData?.kpis?.mentions?.value || 0,
    totalEngagement: dashboardData?.kpis?.engagement_moyen?.value || 0,
    sentimentScore: dashboardData?.kpis?.score_sentiment?.value || 0,
    brandChange: parseFloat(dashboardData?.kpis?.marques_suivies?.trend) || 0,
    postsChange: parseFloat(dashboardData?.kpis?.mentions?.trend) || 0,
    engagementChange: parseFloat(dashboardData?.kpis?.engagement_moyen?.trend) || 0,
    sentimentChange: parseFloat(dashboardData?.kpis?.score_sentiment?.trend) || 0
  };

  const trendData = dashboardData?.timeline || [];
  const platformColors = {
    instagram: '#E1306C',
    facebook: '#1877F2',
    twitter: '#1DA1F2',
    linkedin: '#0A66C2',
    tiktok: '#000000',
    youtube: '#FF0000'
  };

  // Calculer le total des mentions pour les pourcentages
  const totalMentions = (dashboardData?.distribution || []).reduce((sum, p) => sum + (parseFloat(p.mentions) || 0), 0) || 1;
  
  const platformData = (dashboardData?.distribution || []).map(p => {
    const value = parseFloat(p.mentions) || 0;
    return {
      ...p,
      name: p.platform || 'Autre',
      value: value,
      percentage: totalMentions > 0 ? Math.round((value / totalMentions) * 100) : 0,
      color: platformColors[p.platform?.toLowerCase()] || '#6EE7B7'
    };
  });

  // Calculer le total des posts pour les pourcentages
  const totalPosts = (dashboardData?.distribution || []).reduce((sum, p) => sum + (parseFloat(p.publications) || 0), 0) || 1;
  const postsData = (dashboardData?.distribution || []).map(p => {
    const value = parseFloat(p.publications) || 0;
    return {
      ...p,
      name: p.platform || 'Autre',
      value: value,
      percentage: totalPosts > 0 ? Math.round((value / totalPosts) * 100) : 0,
      color: platformColors[p.platform?.toLowerCase()] || '#6EE7B7'
    };
  });

  // Engagement par plateforme
  const totalEngagementDist = (dashboardData?.distribution || []).reduce((sum, p) => sum + (parseFloat(p.engagement) || 0), 0) || 1;
  const engagementDistData = (dashboardData?.distribution || []).map(p => {
    const value = parseFloat(p.engagement) || 0;
    return {
      ...p,
      name: p.platform || 'Autre',
      value: value,
      percentage: totalEngagementDist > 0 ? Math.round((value / totalEngagementDist) * 100) : 0,
      color: platformColors[p.platform?.toLowerCase()] || '#6EE7B7'
    };
  });

  // Calculer le total du sentiment (somme des scores pondérés par le nombre de mentions ou posts, ici simplifié par la somme des scores bruts ou moyenne)
  // Pour la distribution, on veut voir quel plateforme contribue le plus au sentiment positif/negatif ? Non, le user veut "Répartition des sentiments".
  // Si c'est par plateforme, c'est "Sentiment par plateforme".
  // Mais la demande est "Répartition des sentiments". Est-ce par plateforme ou par type (Positif/Neutre/Négatif) ?
  // Vu le JSON : "distribution": [{ platform: "instagram", sentiment: 1 }, ...]. C'est un score moyen par plateforme.
  // Un PieChart de "score moyen" n'a pas de sens (somme des moyennes ?).
  // PEUT-ETRE que le user veut la contribution au sentiment total ? Ou alors le volume de sentiment ?
  // Le JSON montre "sentiment": 1 (score).
  // Si je fais un PieChart, je dois avoir des parts.
  // Hypothèse : "Répartition des sentiments" = Volume de mentions par sentiment (Pos/Neut/Neg) ?
  // MAIS le JSON ne donne PAS ça. Il donne par plateforme.
  // User dit "Distribution par plateforme... ajoute le graphe de post et sentiment".
  // Donc c'est probablement : PieChart des Posts par plateforme ET PieChart du Sentiment par plateforme ???
  // Un PieChart de scores (ex: 3.5 + 4.2 + 1.0) n'a pas de sens physique.
  // Sauf si "sentiment" dans la distribution est un VOLUME de sentiment (ex: nombre de mentions avec sentiment).
  // Regardons le JSON user : "sentiment": 1, "sentiment": 3.8. Ce sont des SCORES.
  // Afficher des scores dans un PieChart est trompeur. Un BarChart serait mieux.
  // MAIS le user a demandé "Répartition".
  // Je vais faire un PieChart basé sur la "Contribution au Sentiment Global" ou simplement afficher les scores.
  // ATTENTION : Le user a montré un screenshot d'un PieChart "Distribution par plateforme - Répartition des mentions".
  // Il veut la même chose pour Posts et Sentiments.
  // Pour les Posts, c'est facile (volume).
  // Pour le Sentiment, si c'est un score, un PieChart est bizarre.
  // Je vais assumer qu'il veut un visuel similaire. Je vais utiliser la valeur absolue du sentiment ou le score * mentions (impact) ?
  // Restons simple : Je vais afficher la valeur du "sentiment" (score) comme "value" du PieChart, même si c'est mathématiquement étrange, c'est ce qui est demandé "ajouté le graphe...".
  // OU ALORS, il veut la répartition des mentions par type de sentiment (Global).
  // MAIS le JSON est `distribution: [{platform: ...}]`.
  // Je vais faire :
  // 1. Posts : PieChart classique (Volume).
  // 2. Sentiment : PieChart des scores ? Ou BarChart ?
  // Je vais faire un BarChart pour le sentiment car c'est une moyenne. C'est plus logique.
  // MAIS il a dit "Répartition".
  // Je vais faire 3 Chart Cards : Mentions (Pie), Posts (Pie), Sentiment (Bar par plateforme).
  
  // Update : Le user a dit "Distribution par plateforme... ajoute le graphe de post et sentiment".
  // Je vais ajouter :
  // 1. Un PieChart pour "Répartition des Posts" (comme Mentions).
  // 2. Un BarChart pour "Score Sentiment par Plateforme". (Un PieChart de score n'a aucun sens).

  const sentimentData = (dashboardData?.distribution || []).map(p => {
    const value = parseFloat(p.commentaires) || 0;
    return {
      ...p,
      name: p.platform || 'Autre',
      value: value,
      color: platformColors[p.platform?.toLowerCase()] || '#6EE7B7'
    };
  });

  // Récupération des marques réelles pour la section "Marques récentes"
  const { data: brandsRaw } = api.useBrands();
  const allBrands = brandsRaw?.data || [];
  
  // On prend les 6 dernières marques ajoutées
  const recentBrands = [...allBrands]
    .sort((a, b) => (b.id || 0) - (a.id || 0))
    .slice(0, 6)
    .map(b => ({
      ...b,
      // On cherche si des stats existent dans le dashboardData.recent_brands (qui a le même ID)
      stats: dashboardData?.recent_brands?.find(rb => rb.id === b.id) || {},
      mentions: b.mentions || (dashboardData?.recent_brands?.find(rb => rb.id === b.id)?.mentions) || 0,
      score: b.score || (dashboardData?.recent_brands?.find(rb => rb.id === b.id)?.score) || 0,
      trend: b.trend || (dashboardData?.recent_brands?.find(rb => rb.id === b.id)?.trend) || '0%',
      platforms: [
        b.facebook && 'facebook',
        b.instagram && 'instagram',
        b.twitter && 'twitter',
        b.linkedin && 'linkedin',
        b.youtube && 'youtube',
        b.tiktok && 'tiktok'
      ].filter(Boolean)
    }));
  const topInfluencers = dashboardData?.influencers || [];

  const getSentimentColor = (score) => {
    if (score > 3.5) return '#10B981'; // Positif
    if (score >= 2.5) return '#F59E0B'; // Neutre
    return '#EF4444'; // Négatif
  };

  const StatCard = ({ icon: Icon, label, value, change, prefix = '', suffix = '', delay = 0 }) => {
    const isPositive = change > 0;
    return (
      <div 
        className="stat-card"
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className="stat-icon">
          <Icon size={24} />
        </div>
        <div className="stat-content">
          <div className="stat-label">{label}</div>
          <div className="stat-value">
            {prefix}{value.toLocaleString()}{suffix}
          </div>
          {change && (
            <div className={`stat-change ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
              <span>{Math.abs(change)}{suffix === '%' ? 'pp' : '%'}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="dashboard-title">Brand Monitor</h1>
            <p className="dashboard-subtitle">Vue d'ensemble de votre e-réputation</p>
          </div>
          {/* <div className="header-actions">
            <button className="btn-secondary">
              <Search size={18} />
              Rechercher
            </button>
            <button className="btn-primary">
              <Plus size={18} />
              Nouvelle étude
            </button>
          </div> */}
        </div>
        
        {/* Time range selector */}
        <div className="time-selector">
          {['24h', '7d', '30d', '90d', 'all'].map((range) => (
            <button
              key={range}
              className={`time-btn ${timeRange === range ? 'active' : ''}`}
              onClick={() => setTimeRange(range)}
            >
              {range}
            </button>
          ))}
        </div>
      </header>


      {isLoading && (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="animate-spin text-emerald-400" size={48} />
          <span className="ml-4 text-xl font-medium">Chargement des données...</span>
        </div>
      )}

      {isError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-8 text-center my-8">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-red-500 mb-2">Erreur de connexion</h2>
          <p className="text-gray-400">Impossible de charger les données du dashboard. Veuillez vérifier que l'API est bien lancée sur http://localhost:5000.</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Réessayer
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="dashboard-grid">
        {/* KPI Cards */}
        <div className="kpi-section">
          <StatCard 
            icon={Target} 
            label="Marques suivies" 
            value={kpiData.totalBrands} 
            // change={kpiData.brandChange}
            delay={0}
          />
          <StatCard 
            icon={MessageSquare} 
            label="Publications" 
            value={kpiData.totalPosts} 
            // change={kpiData.postsChange}
            delay={100}
          />
          <StatCard 
            icon={Heart} 
            label="Engagement total" 
            value={kpiData.totalEngagement} 
            // change={kpiData.engagementChange}
            delay={200}
          />
          <StatCard 
            icon={Activity} 
            label="Score sentiment" 
            value={kpiData.sentimentScore} 
            // change={kpiData.sentimentChange}
            suffix="/5"
            delay={300}
          />
        </div>

        {/* Main Chart */}
        <div className="chart-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Évolution des mentions</h3>
              <p className="card-subtitle">Tendances sur les 7 derniers jours</p>
            </div>
            <div className="metric-selector">
              <button className={selectedMetric === 'mentions' ? 'active' : ''} onClick={() => setSelectedMetric('mentions')}>
                Mentions
              </button>
              <button className={selectedMetric === 'engagement' ? 'active' : ''} onClick={() => setSelectedMetric('engagement')}>
                Engagement
              </button>
              <button className={selectedMetric === 'publications' ? 'active' : ''} onClick={() => setSelectedMetric('publications')}>
                Publications
              </button>
              <button className={selectedMetric === 'sentiment' ? 'active' : ''} onClick={() => setSelectedMetric('sentiment')}>
                Sentiment
              </button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <defs>
                <linearGradient id="mentionsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6EE7B7" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6EE7B7" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FB923C" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FB923C" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151', 
                  borderRadius: '8px',
                  color: '#F3F4F6'
                }} 
              />
              {selectedMetric === 'mentions' && (
                <Line 
                  type="monotone" 
                  dataKey="mentions" 
                  stroke="#6EE7B7" 
                  strokeWidth={3}
                  fill="url(#mentionsGradient)"
                  dot={{ fill: '#6EE7B7', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
              {selectedMetric === 'engagement' && (
                <Line 
                  type="monotone" 
                  dataKey="engagement" 
                  stroke="#FB923C" 
                  strokeWidth={3}
                  fill="url(#engagementGradient)"
                  dot={{ fill: '#FB923C', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
              {selectedMetric === 'publications' && (
                <Line 
                  type="monotone" 
                  dataKey="posts" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
              {selectedMetric === 'sentiment' && (
                <Line 
                  type="monotone" 
                  dataKey="sentiment" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className="chart-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Distribution par plateforme</h3>
              <p className="card-subtitle">
                {selectedDistMetric === 'mentions' && 'Répartition des mentions'}
                {/* {selectedDistMetric === 'engagement' && 'Répartition de l\'engagement'} */}
                {selectedDistMetric === 'publications' && 'Répartition des posts'}
                {selectedDistMetric === 'sentiment' && 'Répartition des commentaires'}
              </p>
            </div>
            <div className="metric-selector">
              <button 
                className={selectedDistMetric === 'mentions' ? 'active' : ''} 
                onClick={() => setSelectedDistMetric('mentions')}
              >
                Mentions
              </button>
              {/* <button 
                className={selectedDistMetric === 'engagement' ? 'active' : ''} 
                onClick={() => setSelectedDistMetric('engagement')}
              >
                Engagement
              </button> */}
              <button 
                className={selectedDistMetric === 'publications' ? 'active' : ''} 
                onClick={() => setSelectedDistMetric('publications')}
              >
                Publications
              </button>
              <button 
                className={selectedDistMetric === 'sentiment' ? 'active' : ''} 
                onClick={() => setSelectedDistMetric('sentiment')}
              >
                Commentaires
              </button>
            </div>
          </div>

          {selectedDistMetric === 'mentions' && (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="platform-legend">
                {platformData.map((platform) => (
                  <div key={platform.name} className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: platform.color }} />
                    <span className="legend-name">{platform.name}</span>
                    <span className="legend-value">{platform.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {selectedDistMetric === 'engagement' && (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={engagementDistData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {engagementDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="platform-legend">
                {engagementDistData.map((platform) => (
                  <div key={platform.name} className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: platform.color }} />
                    <span className="legend-name">{platform.name}</span>
                    <span className="legend-value">{platform.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {selectedDistMetric === 'publications' && (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={postsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {postsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px' 
                    }}
                    formatter={(value) => [value, 'Posts']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="platform-legend">
                {postsData.map((platform) => (
                  <div key={platform.name} className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: platform.color }} />
                    <span className="legend-name">{platform.name}</span>
                    <span className="legend-value">{platform.percentage}%</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {selectedDistMetric === 'sentiment' && (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151', 
                      borderRadius: '8px' 
                    }}
                    formatter={(value) => [value, 'Commentaires']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="platform-legend">
                {sentimentData.map((platform) => {
                  const totalComments = sentimentData.reduce((sum, s) => sum + (parseFloat(s.value) || 0), 0) || 1;
                  const percentage = Math.round((platform.value / totalComments) * 100);
                  return (
                    <div key={platform.name} className="legend-item">
                      <div className="legend-color" style={{ backgroundColor: platform.color }} />
                      <span className="legend-name">{platform.name}</span>
                      <span className="legend-value">{percentage}%</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>


        {/* Recent Brands */}
        <div className="brands-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Marques récentes</h3>
              <p className="card-subtitle">6 dernières marques ajoutées</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/brands')}>
              Voir toutes
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="brands-list">
            {recentBrands.map((brand, index) => (
              <div key={brand.id} className="brand-item" style={{ animationDelay: `${index * 50}ms` }}>
                <div className="brand-info">
                  <div className="brand-avatar">
                    {brand.logo ? (
                      <img src={brand.logo} alt={brand.nom} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      brand.nom?.charAt(0)
                    )}
                  </div>
                  <div className="brand-details">
                    <div className="brand-name">{brand.nom}</div>
                    <div className="brand-sector">{brand.secteur}</div>
                  </div>
                </div>
                <div className="brand-stats">
                  <div className="brand-stat">
                    <MessageSquare size={14} />
                    <span>{(brand.mentions || 0).toLocaleString()}</span>
                  </div>
                  <div className="brand-sentiment" style={{ color: getSentimentColor(brand.score) }}>
                    <Activity size={14} />
                    <span>{brand.score || 0}</span>
                  </div>
                  {/* <div className={`brand-change ${(brand.trend || '').includes('+') ? 'positive' : 'negative'}`}>
                    {brand.trend || '0%'}
                  </div> */}
                </div>
                <div className="brand-platforms">
                  {(brand.platforms || []).slice(0, 3).map((platform) => (
                    <div key={platform} className="platform-badge" title={platform}>
                      {platform.charAt(0)}
                    </div>
                  ))}
                  {(brand.platforms || []).length > 3 && (
                    <div className="platform-badge more">+{(brand.platforms || []).length - 3}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Influencers */}
        <div className="influencers-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top Influenceurs</h3>
              <p className="card-subtitle">Plus fort engagement</p>
            </div>
          </div>
          <div className="influencers-list">
            {topInfluencers.map((influencer, index) => (
              <div key={index} className="influencer-item">
                <div className="rank-badge">#{index + 1}</div>
                <div className="influencer-info">
                  <div className="influencer-name">{influencer.name}</div>
                  <div className="influencer-handle">{influencer.handle}</div>
                </div>
                <div className="influencer-stats">
                  <div className="stat-item">
                    <Users size={14} />
                    <span>{influencer.followers}</span>
                  </div>
                  <div className="stat-item">
                    <Zap size={14} />
                    <span>{(influencer.engagement / 1000).toFixed(1)}K</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="actions-card">
          <h3 className="card-title">Actions rapides</h3>
          <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate('/brands')}>
              <Plus size={20} />
              <span>Ajouter une marque</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/analytics')}>
              <BarChart3 size={20} />
              <span>Créer une étude</span>
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #F3F4F6;
          padding: 2rem;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .dashboard-header {
          margin-bottom: 2.5rem;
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

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .dashboard-title {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 2.5rem;
          font-weight: 400;
          margin: 0;
          background: linear-gradient(135deg, #6EE7B7 0%, #FB923C 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .dashboard-subtitle {
          font-size: 1rem;
          color: #9CA3AF;
          margin: 0.5rem 0 0 0;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .btn-primary, .btn-secondary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-weight: 500;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-primary {
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(110, 231, 183, 0.3);
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .time-selector {
          display: flex;
          gap: 0.5rem;
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .time-btn {
          padding: 0.5rem 1rem;
          border-radius: 8px;
          background: transparent;
          color: #9CA3AF;
          border: none;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .time-btn.active {
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
        }

        .time-btn:hover:not(.active) {
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 1.5rem;
        }

        .kpi-section {
          grid-column: span 12;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .stat-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.75rem;
          display: flex;
          gap: 1.25rem;
          animation: fadeInUp 0.6s ease-out backwards;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #6EE7B7 0%, #FB923C 100%);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255, 255, 255, 0.15);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .stat-card:hover::before {
          opacity: 1;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .stat-icon {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(110, 231, 183, 0.15) 0%, rgba(251, 146, 60, 0.15) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6EE7B7;
          flex-shrink: 0;
        }

        .stat-content {
          flex: 1;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #9CA3AF;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #F3F4F6;
          line-height: 1;
          margin-bottom: 0.5rem;
        }

        .stat-change {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .stat-change.positive {
          color: #10B981;
        }

        .stat-change.negative {
          color: #EF4444;
        }

        .chart-card {
          grid-column: span 8;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.75rem;
          animation: fadeIn 0.8s ease-out 0.2s backwards;
        }

        .chart-card.large {
          grid-column: span 8;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .card-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0;
        }

        .card-subtitle {
          font-size: 0.875rem;
          color: #6B7280;
          margin: 0.25rem 0 0 0;
        }

        .metric-selector {
          display: flex;
          gap: 0.5rem;
          background: rgba(0, 0, 0, 0.2);
          padding: 0.25rem;
          border-radius: 8px;
        }

        .metric-selector button {
          padding: 0.5rem 1rem;
          border-radius: 6px;
          background: transparent;
          color: #9CA3AF;
          border: none;
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
        }

        .metric-selector button.active {
          background: rgba(110, 231, 183, 0.2);
          color: #6EE7B7;
        }

        .platform-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 3px;
        }

        .legend-name {
          font-size: 0.875rem;
          color: #D1D5DB;
        }

        .legend-value {
          font-size: 0.875rem;
          font-weight: 600;
          color: #F3F4F6;
        }

        .brands-card {
          grid-column: span 8;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.75rem;
          animation: fadeIn 0.8s ease-out 0.3s backwards;
        }

        .btn-link {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          background: none;
          border: none;
          color: #6EE7B7;
          cursor: pointer;
          font-weight: 500;
          font-size: 0.875rem;
          transition: all 0.2s;
        }

        .btn-link:hover {
          color: #34D399;
          gap: 0.5rem;
        }

        .brands-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .brand-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          transition: all 0.3s;
          animation: slideInRight 0.5s ease-out backwards;
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .brand-item:hover {
          background: rgba(110, 231, 183, 0.05);
          border-color: rgba(110, 231, 183, 0.2);
          transform: translateX(4px);
        }

        .brand-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex: 1;
        }

        .brand-avatar {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          background: linear-gradient(135deg, #6EE7B7 0%, #FB923C 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
          color: #0f172a;
        }

        .brand-name {
          font-weight: 600;
          color: #F3F4F6;
          font-size: 1rem;
        }

        .brand-sector {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .brand-stats {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .brand-stat, .brand-sentiment {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.875rem;
          color: #D1D5DB;
        }

        .brand-change {
          font-weight: 600;
          font-size: 0.875rem;
          padding: 0.25rem 0.75rem;
          border-radius: 6px;
        }

        .brand-change.positive {
          background: rgba(16, 185, 129, 0.15);
          color: #10B981;
        }

        .brand-change.negative {
          background: rgba(239, 68, 68, 0.15);
          color: #EF4444;
        }

        .brand-platforms {
          display: flex;
          gap: 0.25rem;
        }

        .platform-badge {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          background: rgba(110, 231, 183, 0.15);
          color: #6EE7B7;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .platform-badge.more {
          background: rgba(251, 146, 60, 0.15);
          color: #FB923C;
        }

        .influencers-card, .actions-card {
          grid-column: span 4;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.75rem;
          animation: fadeIn 0.8s ease-out 0.4s backwards;
        }

        .influencers-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .influencer-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          transition: all 0.3s;
        }

        .influencer-item:hover {
          background: rgba(0, 0, 0, 0.3);
        }

        .rank-badge {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: linear-gradient(135deg, #FB923C 0%, #F59E0B 100%);
          color: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.875rem;
        }

        .influencer-info {
          flex: 1;
        }

        .influencer-name {
          font-weight: 600;
          color: #F3F4F6;
          font-size: 0.95rem;
        }

        .influencer-handle {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .influencer-stats {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          align-items: flex-end;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.875rem;
          color: #D1D5DB;
        }

        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background: rgba(110, 231, 183, 0.08);
          border: 1px solid rgba(110, 231, 183, 0.2);
          border-radius: 12px;
          color: #6EE7B7;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s;
        }

        .action-btn:hover {
          background: rgba(110, 231, 183, 0.15);
          border-color: rgba(110, 231, 183, 0.3);
          transform: translateX(4px);
        }

        @media (max-width: 1400px) {
          .chart-card, .brands-card {
            grid-column: span 12;
          }
          
          .influencers-card, .actions-card {
            grid-column: span 6;
          }
        }

        @media (max-width: 768px) {
          .dashboard-container {
            padding: 1rem;
          }
          
          .header-content {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
          
          .dashboard-grid > * {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
