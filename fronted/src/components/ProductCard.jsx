// import React, { useContext } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';
// import { normalizeImageUrl } from '../utils/imageUtils';
// import { MapPin, Calendar, Heart } from 'lucide-react';

// const ProductCard = ({ product }) => {
//   const { user, toggleFavorite } = useContext(AuthContext);
//   const navigate = useNavigate();

//   const isFavorite = user?.wishlist?.includes(product._id);

//   const handleCardClick = () => {
//     navigate(`/products/${product._id}`);
//   };

//   const handleFavoriteClick = async (e) => {
//     e.stopPropagation(); // prevent card redirection click trigger
//     if (!user) {
//       navigate('/login');
//       return;
//     }
//     await toggleFavorite(product._id);
//   };

//   // Format date relative or absolute
//   const formatDate = (dateStr) => {
//     const date = new Date(dateStr);
//     const now = new Date();
//     const diffTime = Math.abs(now - date);
//     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
//     if (diffDays <= 1) return 'Today';
//     if (diffDays === 2) return 'Yesterday';
//     if (diffDays <= 7) return `${diffDays} days ago`;
//     return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
//   };

//   const mainImage = product.images && product.images.length > 0 
//     // ? normalizeImageUrl(product.images[0]) 
//     // : 'https://via.placeholder.com/300x200?text=No+Image+Available';
//      normalizeImageUrl = (url) => {
//       return url ? url.replace(/^http:\/\//i, 'https://') : '';
  
// };

//   return (
//     <div className="product-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
//       <div className="card-image-wrapper">
//         <img src={mainImage} alt={product.title} loading="lazy" />
//         <span className="card-badge">{product.category}</span>
        
//         <button 
//           className={`card-fav-btn flex-center ${isFavorite ? 'active' : ''}`}
//           onClick={handleFavoriteClick}
//           title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
//         >
//           <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
//         </button>
//       </div>

//       <div className="card-content">
//         <span className="card-category">{product.category}</span>
//         <h3 className="card-title" title={product.title}>{product.title}</h3>
//         <p className="card-price">${product.price?.toLocaleString('en-US')}</p>

//         <div className="card-footer">
//           <span className="card-location">
//             <MapPin size={12} />
//             {product.city}
//           </span>
//           <span className="flex-center" style={{ gap: '2px' }}>
//             <Calendar size={12} />
//             {formatDate(product.createdAt)}
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProductCard;




import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Calendar, Heart ,IndianRupeeIcon} from 'lucide-react';

// normalizeImageUrl ફંક્શનને કમ્પોનેન્ટની બહાર ડિફાઇન કરો
const normalizeImageUrl = (url) => {
  return url ? url.replace(/^http:\/\//i, 'https://') : '';
};

const ProductCard = ({ product }) => {
  const { user, toggleFavorite } = useContext(AuthContext);
  const navigate = useNavigate();

  const isFavorite = user?.wishlist?.includes(product._id);

  const handleCardClick = () => {
    navigate(`/products/${product._id}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation(); // prevent card redirection click trigger
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleFavorite(product._id);
  };

  // Format date relative or absolute
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // અહીં normalizeImageUrl ફંક્શનને યોગ્ય રીતે કોલ કર્યો છે
  const mainImage = product.images && product.images.length > 0 
    ? normalizeImageUrl(product.images[0]) 
    : 'https://via.placeholder.com/300x200?text=No+Image+Available';

  return (
    <div className="product-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="card-image-wrapper">
        <img src={mainImage} alt={product.title} loading="lazy" />
        <span className="card-badge">{product.category}</span>
        
        <button 
          className={`card-fav-btn flex-center ${isFavorite ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-content">
        <span className="card-category">{product.category}</span>
        <h3 className="card-title" title={product.title}>{product.title}</h3>
        <p className="card-price"><IndianRupeeIcon size={16}/>{product.price?.toLocaleString('en-IN')}</p>

        <div className="card-footer">
          <span className="card-location">
            <MapPin size={12} />
            {product.city}
          </span>
          <span className="flex-center" style={{ gap: '2px' }}>
            <Calendar size={12} />
            {formatDate(product.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;