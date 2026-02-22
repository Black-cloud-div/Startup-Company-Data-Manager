/**
 * Products page — wraps ProductList component (global view — all companies).
 */
import ProductList from '../components/ProductList';

export default function Products({ onToast }) {
    return <ProductList onToast={onToast} />;
}
