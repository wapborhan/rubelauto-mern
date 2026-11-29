import { Link, NavLink } from "react-router-dom";
import AppIcon from "./AppIcon";

const BackPage = ({ linkFirst, textFirst, textSecond }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex items-center gap-2 text-xs sm:text-sm text-gray-500 bg-white px-4 py-2.5 rounded-lg border border-gray-200 shadow-2xs"
    >
      <NavLink
        to="/dashboard"
        className="text-blue-600 hover:text-blue-700 flex items-center"
        aria-label="Dashboard"
      >
        <AppIcon className="home text-sm" />
      </NavLink>
      {textFirst && (
        <>
          <AppIcon className="chevron-right text-[10px] text-gray-400" />
          <Link to={linkFirst} className="hover:text-gray-800 transition-colors">
            {textFirst}
          </Link>
        </>
      )}
      {textSecond && (
        <>
          <AppIcon className="chevron-right text-[10px] text-gray-400" />
          <span className="text-gray-800 font-semibold">{textSecond}</span>
        </>
      )}
    </nav>
  );
};

export default BackPage;
