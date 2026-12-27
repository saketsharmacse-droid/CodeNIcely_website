/** The city's labelled districts (ids match stage/city LABELLED) and where each leads. */
export const districts = [
  { id: "steel", name: "Metals distribution", what: "Steel yard", href: "/industries/metals-distribution" },
  { id: "fabrication", name: "Metal fabrication", what: "Workshop", href: "/industries/metal-fabrication" },
  { id: "logistics", name: "Logistics & trucking", what: "Warehouse and docks", href: "/industries/logistics-trucking" },
  { id: "society", name: "Property & community management", what: "Housing society", href: "/industries/property-community-management" },
  { id: "lending", name: "KarroFin", what: "Digital lending", href: "/case-studies/cashpo" },
  { id: "loads", name: "Vahak", what: "Truck loads marketplace", href: "/case-studies/vahak" },
  { id: "shops", name: "GimBooks", what: "Bookkeeping for small businesses", href: "/case-studies/gimbooks" },
  { id: "pharmacy", name: "HealthPotli", what: "Online pharmacy", href: "/case-studies/healthpotli" },
] as const;
