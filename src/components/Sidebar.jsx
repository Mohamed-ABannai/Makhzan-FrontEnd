const groups = [
  ["WORKSPACE", [["Dashboard", "▦"]]],
  [
    "OPERATIONS",
    [
      ["Inventory", "□"],
      ["Categories", "▧"],
      ["Suppliers", "◇"],
      ["Customers", "◎"],
      ["Invoices", "▤"],
    ],
  ],
  [
    "ADMINISTRATION",
    [
      ["Staff Management", "♙"],
      ["My Profile", "◉"],
    ],
  ],
];
export default function Sidebar({
  open,
  section,
  onSelect,
  onLogout,
  onClose,
}) {
  return (
    <>
      {open && (
        <button
          className="mk-overlay"
          onClick={onClose}
          aria-label="Close menu"
        />
      )}
      <aside className={"mk-sidebar" + (open ? " mk-open" : "")}>
        <div className="mk-brand">
          <span className="mk-logo">M</span>
          <div>
            MAKHZAN<small>ERP WORKSPACE</small>
          </div>
        </div>
        <div className="mk-workspace">
          <span className="mk-dot" /> Admin workspace
        </div>
        <nav aria-label="Main navigation">
          {groups.map(([label, items]) => (
            <div className="mk-navgroup" key={label}>
              <small>{label}</small>
              {items.map(([name, icon]) => (
                <button
                  key={name}
                  className={section === name ? "mk-active" : ""}
                  aria-current={section === name ? "page" : undefined}
                  onClick={() => onSelect(name)}
                >
                  <span>{icon}</span>
                  {name}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="mk-sidebar-bottom">
          <button onClick={onLogout}>
            <span>↪</span> Sign out
          </button>
          <small>MAKHZAN · ERP SYSTEM</small>
        </div>
      </aside>
    </>
  );
}
