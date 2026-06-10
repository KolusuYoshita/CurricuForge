import React from 'react';
import { Search } from 'lucide-react';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onSearch?: (value: string) => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ onSearch, className = '', ...props }) => (
  <div className="relative">
    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
    <input
      type="text"
      className={`input pl-9 ${className}`}
      onChange={(e) => onSearch?.(e.target.value)}
      {...props}
    />
  </div>
);

export default SearchInput;
