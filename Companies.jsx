/**
 * Companies page — wraps CompanyList component.
 */
import CompanyList from '../components/CompanyList';

export default function Companies({ onToast }) {
    return <CompanyList onToast={onToast} />;
}
