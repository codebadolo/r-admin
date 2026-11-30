import { LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Button, Dropdown, Layout, Menu, Space, Tag, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { libellesRoles } from '../auth/droits';
import ClocheNotifications from './ClocheNotifications';
import { itemsMenu, NAVIGATION } from './menu';

const { Sider, Header, Content } = Layout;

function groupeOuvert(chemin) {
  const groupe = NAVIGATION.find((e) => e.enfants?.some((enf) => chemin.startsWith(enf.cle.split('?')[0])));
  return groupe ? [groupe.cle] : [];
}

export default function LayoutPrincipal() {
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [replie, setReplie] = useState(false);
  const [ouverts, setOuverts] = useState(() => groupeOuvert(location.pathname));

  const items = useMemo(() => itemsMenu(utilisateur), [utilisateur]);
  const courant = location.pathname + location.search;
  const selection = [items.flatMap((i) => [i, ...(i.children || [])]).some((i) => i.key === courant) ? courant : location.pathname];
  const nom = [utilisateur?.prenom, utilisateur?.nom].filter(Boolean).join(' ') || utilisateur?.email;

  const menuCompte = {
    items: [
      { key: 'roles', disabled: true, label: <Space wrap>{libellesRoles(utilisateur).map((r) => <Tag key={r}>{r}</Tag>)}</Space> },
      { type: 'divider' },
      { key: 'deconnexion', icon: <LogoutOutlined />, danger: true, label: 'Déconnexion' },
    ],
    onClick: async ({ key }) => {
      if (key === 'deconnexion') {
        await deconnexion();
        navigate('/connexion');
      }
    },
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={replie} trigger={null} width={256} breakpoint="lg" onBreakpoint={setReplie}
             style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'auto' }}>
        <div className="rs-logo" onClick={() => navigate('/')}>
          <span className="rs-logo-marque">R</span>
          {!replie && <span>RohStore · Back-office</span>}
        </div>
        <Menu theme="dark" mode="inline" items={items} selectedKeys={selection}
              openKeys={replie ? undefined : ouverts} onOpenChange={setOuverts}
              onClick={({ key }) => navigate(key)} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 20px', display: 'flex', alignItems: 'center',
                         justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10,
                         borderBottom: '1px solid #eee' }}>
          <Button type="text" icon={replie ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setReplie(!replie)} aria-label="Replier le menu" />
          <Space size="large">
            <ClocheNotifications />
            <Dropdown menu={menuCompte} trigger={['click']} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar src={utilisateur?.photo || undefined} icon={<UserOutlined />} />
                <Typography.Text strong>{nom}</Typography.Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ padding: 20 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
