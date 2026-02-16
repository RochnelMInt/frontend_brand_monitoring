import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, Facebook, Instagram, Linkedin, Youtube, Globe, Save, X, Check, AlertTriangle, Loader2 } from 'lucide-react';
import { api } from '../services/api';

const XIcon = ({ size = 24, ...props }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const TikTokIcon = ({ size = 24, ...props }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
  </svg>
);

const platformIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: XIcon,
  linkedin: Linkedin,
  youtube: Youtube,
  tiktok: TikTokIcon,
  website: Globe
};

const sectorIcons = {
  'Technologie': '💻',
  'Mode & Lifestyle': '👗',
  'Alimentation': '🍔',
  'Santé': '⚕️',
  'Finance': '💰',
  'Environnement': '🌱'
};
const BrandModal = ({ 
  showModal, 
  setShowModal, 
  modalMode, 
  formData, 
  setFormData, 
  handleSubmit, 
  sectors 
}) => {
  if (!showModal) return null;

  return (
    <div className="modal-overlay" onClick={() => setShowModal(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{modalMode === 'create' ? 'Ajouter une marque' : 'Modifier la marque'}</h2>
          <button className="modal-close" onClick={() => setShowModal(false)}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Informations générales</h3>
            
            {/* Logo Input */}
            <div className="form-group">
              <label>Logo URL</label>
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  value={formData.logo || ''}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  className="flex-1"
                />
                {formData.logo && (
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-700 bg-gray-800 flex items-center justify-center">
                    <img 
                      src={formData.logo} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Nom de la marque *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: TechCorp"
                required
              />
            </div>

            <div className="form-group">
              <label>Secteur d'activité *</label>
              <select
                value={formData.sector}
                onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                required
              >
                <option value="">Sélectionner un secteur</option>
                {sectors.map(sector => (
                  <option key={sector.id} value={sector.name}>
                    {sector.icon} {sector.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <h3>Comptes sociaux</h3>
            <p className="form-hint">Ajoutez les URLs des profils que vous souhaitez surveiller</p>

            {Object.keys(platformIcons).map((platform) => {
              const Icon = platformIcons[platform];
              return (
                <div key={platform} className="form-group platform-input">
                  <label>
                    <Icon size={18} />
                    {platform.charAt(0).toUpperCase() + platform.slice(1)}
                  </label>
                  <input
                    type="url"
                    value={formData[platform]}
                    onChange={(e) => setFormData({ ...formData, [platform]: e.target.value })}
                    placeholder={`https://${platform}.com/...`}
                  />
                </div>
              );
            })}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-submit">
              <Save size={18} />
              {modalMode === 'create' ? 'Créer la marque' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SectorModal = ({ 
  showSectorModal, 
  setShowSectorModal, 
  modalMode, 
  sectorFormData, 
  setSectorFormData, 
  handleSectorSubmit 
}) => {
  if (!showSectorModal) return null;

  return (
    <div className="modal-overlay" onClick={() => setShowSectorModal(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{modalMode === 'create' ? 'Ajouter un secteur' : 'Modifier le secteur'}</h2>
          <button className="modal-close" onClick={() => setShowSectorModal(false)}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSectorSubmit}>
          <div className="form-group">
            <label>Nom du secteur *</label>
            <input
              type="text"
              value={sectorFormData.nom}
              onChange={(e) => setSectorFormData({ nom: e.target.value })}
              placeholder="Ex: Assurance"
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={() => setShowSectorModal(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-submit">
              <Save size={18} />
              {modalMode === 'create' ? 'Créer le secteur' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DeleteConfirmationModal = ({ 
  showDeleteModal, 
  setShowDeleteModal, 
  itemToDelete, 
  confirmDelete 
}) => {
  if (!showDeleteModal || !itemToDelete) return null;

  return (
    <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
      <div className="modal-content delete-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="text-red-500 flex items-center gap-2">
            <AlertTriangle size={24} />
            Supprimer {itemToDelete.type === 'brand' ? 'une marque' : 'un secteur'}
          </h2>
          <button className="modal-close" onClick={() => setShowDeleteModal(false)}>
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-gray-300 mb-6">
            Êtes-vous sûr de vouloir supprimer <span className="font-bold text-white">{itemToDelete.name}</span> ?
            <br />
            <span className="text-sm text-gray-500 mt-2 block">
              Cette action est irréversible et supprimera toutes les données associées.
            </span>
          </p>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={() => setShowDeleteModal(false)}>
              Annuler
            </button>
            <button 
              type="button" 
              className="btn-submit bg-red-500 hover:bg-red-600 border-red-500"
              onClick={confirmDelete}
            >
              <Trash2 size={18} />
              Confirmer la suppression
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const BrandManagement = () => {
  const [activeTab, setActiveTab] = useState('brands');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [selectedBrand, setSelectedBrand] = useState(null);
  
  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null); // { id, type, name }

  // Mutations API
  const createMutation = api.useCreateBrand();
  const updateMutation = api.useUpdateBrand();
  const deleteMutation = api.useDeleteBrand();

  // Récupération des données via API
  const { data: brandsData, isLoading, isError } = api.useBrands(selectedSector === 'all' ? '' : selectedSector);
  
  const brands = (brandsData?.data || []).map(b => ({
    ...b,
    name: b.nom,
    sector: b.secteur,
    logo: b.logo,
    accounts: Object.fromEntries(Object.entries({
      facebook: b.facebook,
      instagram: b.instagram,
      twitter: b.twitter,
      linkedin: b.linkedin,
      youtube: b.youtube,
      tiktok: b.tiktok,
      website: b.web
    }).filter(([_, v]) => v)),
    platformsCount: b.platforms_count,
    postsCount: b.publications || b.mentions || 0,
    lastUpdate: b.created_at ? new Date(b.created_at).toLocaleDateString('fr-FR') : '--'
  }));

  const allBrandsForSectors = brandsData?.data || [];
  const uniqueSectors = [...new Set(allBrandsForSectors.map(b => b.secteur))].filter(Boolean);
  
  const { data: sectorsRaw, isLoading: loadingSectors } = api.useSectors();
  const sectorsData = sectorsRaw?.data || [];
  


  const sectors = sectorsData.map((s) => ({
    id: s.id,
    name: s.nom,
    slug: s.nom,
    icon: sectorIcons[s.nom] || '📦',
    color: '#3B82F6',
    brandsCount: allBrandsForSectors.filter(b => b.secteur === s.nom).length
  }));

  const createSectorMutation = api.useCreateSector();
  const updateSectorMutation = api.useUpdateSector();
  const deleteSectorMutation = api.useDeleteSector();

  const [formData, setFormData] = useState({
    name: '',
    sector: '',
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    youtube: '',
    tiktok: '',
    website: ''
  });



  const handleCreateBrand = () => {
    setModalMode('create');
    setSelectedBrand(null);
    setFormData({
      logo: '',
      name: '',
      sector: '',
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      youtube: '',
      tiktok: '',
      website: ''
    });
    setShowModal(true);
  };

  const handleEditBrand = (brand) => {
    setModalMode('edit');
    setSelectedBrand(brand);
    setFormData({
      logo: brand.logo || '',
      name: brand.name,
      sector: brand.sector,
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: '',
      youtube: '',
      tiktok: '',
      website: '',
      ...brand.accounts
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const payload = {
      nom: formData.name,
      logo: formData.logo,
      secteur: formData.sector,
      facebook: formData.facebook,
      instagram: formData.instagram,
      twitter: formData.twitter,
      linkedin: formData.linkedin,
      youtube: formData.youtube,
      tiktok: formData.tiktok,
      web: formData.website
    };

    if (modalMode === 'edit') {
      updateMutation.mutate({ id: selectedBrand.id, ...payload }, {
        onSuccess: () => setShowModal(false)
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => setShowModal(false)
      });
    }
  };

  const [showSectorModal, setShowSectorModal] = useState(false);
  const [sectorFormData, setSectorFormData] = useState({ nom: '' });
  const [editingSector, setEditingSector] = useState(null);

  const handleCreateSector = () => {
    setModalMode('create');
    setEditingSector(null);
    setSectorFormData({ nom: '' });
    setShowSectorModal(true);
  };

  const handleEditSector = (sector) => {
    setModalMode('edit');
    setEditingSector(sector);
    setSectorFormData({ nom: sector.name });
    setShowSectorModal(true);
  };

  const handleSectorSubmit = (e) => {
    e.preventDefault();
    if (modalMode === 'edit') {
      updateSectorMutation.mutate({ id: editingSector.id, nom: sectorFormData.nom }, {
        onSuccess: () => setShowSectorModal(false)
      });
    } else {
      createSectorMutation.mutate({ nom: sectorFormData.nom }, {
        onSuccess: () => setShowSectorModal(false)
      });
    }
  };

  const handleDeleteSector = (sector) => {
    setItemToDelete({ id: sector.id, type: 'sector', name: sector.name });
    setShowDeleteModal(true);
  };

  const handleDelete = (brand) => {
    setItemToDelete({ id: brand.id, type: 'brand', name: brand.name });
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;

    if (itemToDelete.type === 'brand') {
      deleteMutation.mutate(itemToDelete.id, {
        onSuccess: () => setShowDeleteModal(false)
      });
    } else if (itemToDelete.type === 'sector') {
      deleteSectorMutation.mutate(itemToDelete.id, {
        onSuccess: () => setShowDeleteModal(false)
      });
    }
  };





  return (
    <div className="management-container">
      {/* Header */}
      <div className="management-header">
        <div>
          <h1 className="page-title">Gestion des Marques & Études</h1>
          <p className="page-subtitle">Gérez vos marques, secteurs et créez de nouvelles études</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab ${activeTab === 'brands' ? 'active' : ''}`}
          onClick={() => setActiveTab('brands')}
        >
          Marques
        </button>
        <button 
          className={`tab ${activeTab === 'sectors' ? 'active' : ''}`}
          onClick={() => setActiveTab('sectors')}
        >
          Secteurs
        </button>
        <button 
          className={`tab ${activeTab === 'studies' ? 'active' : ''}`}
          onClick={() => setActiveTab('studies')}
        >
          Créer une étude
        </button>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center p-20">
          <Loader2 className="animate-spin text-emerald-400 mb-4" size={48} />
          <p className="text-gray-400">Récupération des données en cours...</p>
        </div>
      )}

      {isError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-8 text-center my-8">
          <AlertTriangle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-xl font-bold text-red-500 mb-2">Impossible de charger les marques</h2>
          <p className="text-gray-400">Une erreur est survenue lors de la communication avec le serveur API.</p>
        </div>
      )}

      {/* Brands Tab */}
      {activeTab === 'brands' && (
        <div className="tab-content">
          {/* Filters */}
          <div className="filters-bar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Rechercher une marque..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="sector-filter"
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
            >
              <option value="all">Tous les secteurs</option>
              {sectors.map(sector => (
                <option key={sector.id} value={sector.slug}>
                  {sector.icon} {sector.name}
                </option>
              ))}
            </select>

            <button className="btn-primary" onClick={handleCreateBrand}>
              <Plus size={18} />
              Nouvelle marque
            </button>
          </div>

          {/* Brands Grid */}
          <div className="brands-grid">
            {brands.map((brand, index) => (
              <div key={brand.id} className="brand-card" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="brand-card-header">
                  <div className="brand-logo">
                    {brand.logo && (brand.logo.startsWith('http') || brand.logo.startsWith('/')) ? (
                      <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      brand.logo || brand.name.charAt(0)
                    )}
                  </div>
                  <div className="brand-actions">
                    <button className="action-icon" onClick={() => handleEditBrand(brand)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="action-icon danger" onClick={() => handleDelete(brand)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 className="brand-card-name">{brand.name}</h3>
                <div className="brand-card-sector">{brand.sector}</div>

                <div className="brand-card-stats">
                  <div className="stat">
                    <div className="stat-value">{brand.postsCount.toLocaleString()}</div>
                    <div className="stat-label">Publications</div>
                  </div>
                  <div className="stat">
                    <div className="stat-value">{brand.platformsCount || Object.keys(brand.accounts).length}</div>
                    <div className="stat-label">Plateformes</div>
                  </div>
                </div>

                <div className="brand-card-platforms">
                  {Object.entries(brand.accounts).map(([platform, url]) => {
                    const Icon = platformIcons[platform];
                    return Icon ? (
                      <a 
                        key={platform} 
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="platform-icon" 
                        title={platform}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Icon size={16} />
                      </a>
                    ) : null;
                  })}
                </div>

                <div className="brand-card-footer">
                  <span className="last-update">Mis à jour {brand.lastUpdate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sectors Tab */}
      {activeTab === 'sectors' && (
        <div className="tab-content">
          <div className="sectors-header">
            <p className="section-description">
              Gérez les secteurs d'activité pour mieux catégoriser vos marques
            </p>
            <button className="btn-primary" onClick={handleCreateSector}>
              <Plus size={18} />
              Nouveau secteur
            </button>
          </div>

          <div className="sectors-grid">
            {sectors.map((sector, index) => (
              <div key={sector.id} className="sector-card" style={{ animationDelay: `${index * 80}ms` }}>
                <div className="sector-icon" style={{ backgroundColor: sector.color + '20', color: sector.color }}>
                  {sector.icon}
                </div>
                <div className="sector-info">
                  <h3 className="sector-name">{sector.name}</h3>
                  <div className="sector-count">{sector.brandsCount} marques</div>
                </div>
                <div className="sector-actions">
                  <button className="action-icon" onClick={() => handleEditSector(sector)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="action-icon danger" disabled={sector.brandsCount > 0} onClick={() => handleDeleteSector(sector)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {sectors.some(s => s.brandsCount > 0) && (
            <div className="info-banner">
              <AlertTriangle size={18} />
              <span>Impossible de supprimer un secteur contenant des marques. Réassignez d'abord les marques.</span>
            </div>
          )}
        </div>
      )}

      {/* Studies Tab */}
      {activeTab === 'studies' && (
        <div className="tab-content">
          <div className="study-wizard">
            <div className="wizard-step">
              <div className="step-number active">1</div>
              <div className="step-content">
                <h3>Sélection des marques</h3>
                <p>Choisissez une ou plusieurs marques à analyser</p>
                <div className="brand-selection">
                  {brands.map(brand => (
                    <label key={brand.id} className="checkbox-card">
                      <input type="checkbox" />
                      <div className="checkbox-content">
                        <div className="checkbox-logo">
                          {brand.logo && (brand.logo.startsWith('http') || brand.logo.startsWith('/')) ? (
                            <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover rounded-md" />
                          ) : (
                            brand.logo || brand.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <div className="checkbox-name">{brand.name}</div>
                          <div className="checkbox-meta">{brand.sector}</div>
                        </div>
                      </div>
                      <Check className="check-icon" size={18} />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="wizard-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Plateformes et sources</h3>
                <p>Sélectionnez les plateformes à surveiller</p>
                <div className="platforms-grid">
                  {Object.entries(platformIcons).map(([platform, Icon]) => (
                    <label key={platform} className="platform-checkbox">
                      <input type="checkbox" />
                      <div className="platform-box">
                        <Icon size={24} />
                        <span>{platform.charAt(0).toUpperCase() + platform.slice(1)}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="wizard-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Période d'analyse</h3>
                <p>Définissez la plage de dates pour la collecte</p>
                <div className="date-inputs">
                  <div className="form-group">
                    <label>Date de début</label>
                    <input type="date" defaultValue="2026-01-15" />
                  </div>
                  <div className="form-group">
                    <label>Date de fin</label>
                    <input type="date" defaultValue="2026-01-22" />
                  </div>
                </div>
              </div>
            </div>

            <div className="wizard-actions">
              <button className="btn-secondary">Annuler</button>
              <button className="btn-primary-large">
                <Play size={18} />
                Lancer l'étude
              </button>
            </div>
          </div>
        </div>
      )}

      <BrandModal 
        showModal={showModal}
        setShowModal={setShowModal}
        modalMode={modalMode}
        formData={formData}
        setFormData={setFormData}
        handleSubmit={handleSubmit}
        sectors={sectors}
      />
      
      <SectorModal 
        showSectorModal={showSectorModal}
        setShowSectorModal={setShowSectorModal}
        modalMode={modalMode}
        sectorFormData={sectorFormData}
        setSectorFormData={setSectorFormData}
        handleSectorSubmit={handleSectorSubmit}
      />

      <SectorModal 
        showSectorModal={showSectorModal}
        setShowSectorModal={setShowSectorModal}
        modalMode={modalMode}
        sectorFormData={sectorFormData}
        setSectorFormData={setSectorFormData}
        handleSectorSubmit={handleSectorSubmit}
      />

      <DeleteConfirmationModal 
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
        itemToDelete={itemToDelete}
        confirmDelete={confirmDelete}
      />

      <style jsx>{`
        .management-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          padding: 2rem;
          color: #F3F4F6;
        }

        .management-header {
          margin-bottom: 2rem;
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

        .page-subtitle {
          font-size: 1rem;
          color: #9CA3AF;
          margin: 0.5rem 0 0 0;
        }

        .tabs-container {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 2rem;
          background: rgba(255, 255, 255, 0.03);
          padding: 0.5rem;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .tab {
          flex: 1;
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
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .filters-bar {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .search-box {
          flex: 1;
          min-width: 300px;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          padding: 0 1rem;
          color: #9CA3AF;
        }

        .search-box input {
          flex: 1;
          background: none;
          border: none;
          padding: 0.875rem 0;
          color: #F3F4F6;
          font-size: 0.95rem;
          outline: none;
        }

        .search-box input::placeholder {
          color: #6B7280;
        }

        .sector-filter {
          padding: 0.875rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          color: #F3F4F6;
          font-size: 0.95rem;
          cursor: pointer;
          outline: none;
          min-width: 200px;
        }

        .sector-filter option {
          background: #1F2937;
        }

        .btn-primary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.875rem 1.5rem;
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(110, 231, 183, 0.3);
        }

        .brands-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .brand-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 1.5rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          animation: fadeInUp 0.6s ease-out backwards;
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

        .brand-card:hover {
          transform: translateY(-4px);
          border-color: rgba(110, 231, 183, 0.3);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .brand-card-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }

        .brand-logo {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(110, 231, 183, 0.15) 0%, rgba(251, 146, 60, 0.15) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.75rem;
        }

        .brand-actions {
          display: flex;
          gap: 0.5rem;
        }

        .action-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #9CA3AF;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .action-icon:hover {
          background: rgba(110, 231, 183, 0.15);
          border-color: rgba(110, 231, 183, 0.3);
          color: #6EE7B7;
        }

        .action-icon.danger:hover:not(:disabled) {
          background: rgba(239, 68, 68, 0.15);
          border-color: rgba(239, 68, 68, 0.3);
          color: #EF4444;
        }

        .action-icon:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .brand-card-name {
          font-size: 1.25rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.25rem 0;
        }

        .brand-card-sector {
          font-size: 0.875rem;
          color: #6B7280;
          margin-bottom: 1.25rem;
        }

        .brand-card-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.25rem;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 10px;
        }

        .stat {
          text-align: center;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: #6EE7B7;
        }

        .stat-label {
          font-size: 0.75rem;
          color: #9CA3AF;
          margin-top: 0.25rem;
        }

        .brand-card-platforms {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .platform-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: rgba(110, 231, 183, 0.1);
          border: 1px solid rgba(110, 231, 183, 0.2);
          color: #6EE7B7;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .platform-icon:hover {
          background: rgba(110, 231, 183, 0.2);
          transform: translateY(-2px);
        }

        .brand-card-footer {
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .last-update {
          font-size: 0.8125rem;
          color: #6B7280;
        }

        /* Sectors Tab */
        .sectors-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .section-description {
          color: #9CA3AF;
          font-size: 0.95rem;
        }

        .sectors-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2rem;
        }

        .sector-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          padding: 1.25rem;
          transition: all 0.3s;
          animation: fadeInUp 0.5s ease-out backwards;
        }

        .sector-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .sector-icon {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }

        .sector-info {
          flex: 1;
        }

        .sector-name {
          font-size: 1rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.25rem 0;
        }

        .sector-count {
          font-size: 0.875rem;
          color: #6B7280;
        }

        .sector-actions {
          display: flex;
          gap: 0.5rem;
        }

        .info-banner {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: rgba(251, 146, 60, 0.1);
          border: 1px solid rgba(251, 146, 60, 0.3);
          border-radius: 12px;
          color: #FB923C;
          font-size: 0.875rem;
        }

        /* Studies Wizard */
        .study-wizard {
          max-width: 900px;
          margin: 0 auto;
        }

        .wizard-step {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 2.5rem;
          animation: fadeIn 0.6s ease-out;
        }

        .step-number {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.05);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: #6B7280;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .step-number.active {
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          border-color: transparent;
          color: #0f172a;
        }

        .step-content {
          flex: 1;
        }

        .step-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.5rem 0;
        }

        .step-content > p {
          color: #9CA3AF;
          margin: 0 0 1.5rem 0;
        }

        .brand-selection {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 1rem;
        }

        .checkbox-card {
          position: relative;
          display: block;
          cursor: pointer;
        }

        .checkbox-card input {
          position: absolute;
          opacity: 0;
        }

        .checkbox-content {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 2px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          transition: all 0.3s;
        }

        .checkbox-card input:checked ~ .checkbox-content {
          background: rgba(110, 231, 183, 0.1);
          border-color: #6EE7B7;
        }

        .checkbox-card:hover .checkbox-content {
          border-color: rgba(255, 255, 255, 0.2);
        }

        .checkbox-logo {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          background: linear-gradient(135deg, rgba(110, 231, 183, 0.2) 0%, rgba(251, 146, 60, 0.2) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
        }

        .checkbox-name {
          font-weight: 600;
          color: #F3F4F6;
          font-size: 0.95rem;
        }

        .checkbox-meta {
          font-size: 0.8125rem;
          color: #6B7280;
        }

        .check-icon {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          color: #6EE7B7;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .checkbox-card input:checked ~ .checkbox-content ~ .check-icon {
          opacity: 1;
        }

        .platforms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 1rem;
        }

        .platform-checkbox {
          display: block;
          cursor: pointer;
        }

        .platform-checkbox input {
          display: none;
        }

        .platform-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          padding: 1.25rem;
          background: rgba(255, 255, 255, 0.03);
          border: 2px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          transition: all 0.3s;
          color: #9CA3AF;
        }

        .platform-checkbox input:checked ~ .platform-box {
          background: rgba(110, 231, 183, 0.1);
          border-color: #6EE7B7;
          color: #6EE7B7;
        }

        .platform-checkbox:hover .platform-box {
          border-color: rgba(255, 255, 255, 0.2);
        }

        .date-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #D1D5DB;
        }

        .form-group input,
        .form-group select {
          padding: 0.875rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          color: #F3F4F6;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
        }

        .form-group input:focus,
        .form-group select:focus {
          border-color: #6EE7B7;
          background: rgba(110, 231, 183, 0.05);
        }

        .wizard-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .btn-secondary {
          padding: 0.875rem 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-primary-large {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 2rem;
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .btn-primary-large:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(110, 231, 183, 0.4);
        }

        /* Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease-out;
        }

        .modal-content {
          background: #1F2937;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.75rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .modal-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0;
        }

        .modal-close {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          border: none;
          color: #9CA3AF;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .modal-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #F3F4F6;
        }

        form {
          padding: 1.75rem;
        }

        .form-section {
          margin-bottom: 2rem;
        }

        .form-section h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #F3F4F6;
          margin: 0 0 0.5rem 0;
        }

        .form-hint {
          font-size: 0.875rem;
          color: #6B7280;
          margin: 0 0 1rem 0;
        }

        .platform-input label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .btn-cancel {
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          color: #F3F4F6;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-cancel:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-submit {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #6EE7B7 0%, #34D399 100%);
          color: #0f172a;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(110, 231, 183, 0.4);
        }

        @media (max-width: 768px) {
          .management-container {
            padding: 1rem;
          }

          .brands-grid,
          .sectors-grid {
            grid-template-columns: 1fr;
          }

          .filters-bar {
            flex-direction: column;
          }

          .search-box {
            min-width: auto;
          }

          .date-inputs {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const Play = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"></polygon>
  </svg>
);

export default BrandManagement;
