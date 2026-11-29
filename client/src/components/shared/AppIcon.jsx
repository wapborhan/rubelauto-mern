import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpCircle,
  ArrowUpRight,
  Banknote,
  BarChart3,
  Box,
  Building2,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Database,
  DollarSign,
  Eye,
  File,
  FileCheck,
  FileEdit,
  FileSpreadsheet,
  FileText,
  FilterX,
  History,
  Home,
  IdCard,
  Inbox,
  Info,
  Landmark,
  Loader2,
  Lock,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  MinusCircle,
  Pencil,
  Percent,
  Phone,
  Plus,
  PlusCircle,
  Printer,
  Receipt,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Snowflake,
  Sun,
  Tag,
  Trash2,
  User,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
  XCircle,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  "pi-arrow-circle-down": ArrowDownCircle,
  "pi-arrow-circle-up": ArrowUpCircle,
  "pi-arrow-down-left": ArrowDownLeft,
  "pi-arrow-left": ArrowLeft,
  "pi-arrow-right": ArrowRight,
  "pi-arrow-up-right": ArrowUpRight,
  "pi-arrows-h": ArrowLeftRight,
  "pi-bolt": Zap,
  "pi-box": Box,
  "pi-building": Building2,
  "pi-building-columns": Landmark,
  "pi-calendar": Calendar,
  "pi-car": Car,
  "pi-cart-plus": ShoppingCart,
  "pi-chart-bar": BarChart3,
  "pi-check": Check,
  "pi-check-circle": CheckCircle2,
  "pi-chevron-down": ChevronDown,
  "pi-chevron-left": ChevronLeft,
  "pi-chevron-right": ChevronRight,
  "pi-cog": Settings,
  "pi-comment": MessageSquare,
  "pi-credit-card": CreditCard,
  "pi-database": Database,
  "pi-dollar": DollarSign,
  "pi-exclamation-triangle": AlertTriangle,
  "pi-eye": Eye,
  "pi-file": File,
  "pi-file-check": FileCheck,
  "pi-file-edit": FileEdit,
  "pi-file-excel": FileSpreadsheet,
  "pi-file-pdf": FileText,
  "pi-filter-slash": FilterX,
  "pi-history": History,
  "pi-home": Home,
  "pi-id-card": IdCard,
  "pi-inbox": Inbox,
  "pi-info-circle": Info,
  "pi-lock": Lock,
  "pi-map": MapIcon,
  "pi-map-marker": MapPin,
  "pi-minus-circle": MinusCircle,
  "pi-mobile": Smartphone,
  "pi-money-bill": Banknote,
  "pi-pencil": Pencil,
  "pi-percentage": Percent,
  "pi-phone": Phone,
  "pi-plus": Plus,
  "pi-plus-circle": PlusCircle,
  "pi-print": Printer,
  "pi-receipt": Receipt,
  "pi-search": Search,
  "pi-shield": Shield,
  "pi-shopping-bag": ShoppingBag,
  "pi-shopping-cart": ShoppingCart,
  "pi-snowflake": Snowflake,
  "pi-spinner": Loader2,
  "pi-sun": Sun,
  "pi-tag": Tag,
  "pi-times": X,
  "pi-times-circle": XCircle,
  "pi-trash": Trash2,
  "pi-user": User,
  "pi-user-edit": UserCog,
  "pi-user-plus": UserPlus,
  "pi-users": Users,
  "pi-wallet": Wallet,
  "pi-wrench": Wrench,
};

/**
 * Renders a Lucide icon from a PrimeIcon-style name or short name,
 * scaling proportionally via `1em` so Tailwind `text-*` classes work seamlessly.
 */
const AppIcon = ({ name = "", className = "" }) => {
  const tokens = `${name} ${className}`.trim().split(/\s+/).filter(Boolean);
  let iconKey = "";
  let spin = false;
  const extraClasses = [];

  for (const tok of tokens) {
    if (tok === "pi") continue;
    if (tok === "pi-spin") {
      spin = true;
      continue;
    }
    const cleanTok = tok.replace(/^(?:pi)?-+/, "");
    const normalized = `pi-${cleanTok}`;
    if (ICON_MAP[normalized]) {
      iconKey = normalized;
    } else {
      extraClasses.push(tok);
    }
  }

  const IconComp = ICON_MAP[iconKey] || Info;
  const finalClass = [
    "inline-block shrink-0 w-[1em] h-[1em] align-middle",
    spin ? "animate-spin" : "",
    ...extraClasses,
  ]
    .filter(Boolean)
    .join(" ");

  return <IconComp className={finalClass} aria-hidden="true" />;
};

export default AppIcon;
