import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      {/* Main content — offset for sidebar */}
      <div className="lg:pl-60">
        {/* Top padding for mobile bar */}
        <div className="pt-14 lg:pt-0">
          <main className="p-4 md:p-6 lg:p-8 min-h-screen">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
