import { Container } from '@mantine/core';
import { IconHistory, IconChevronLeft } from '@tabler/icons-react';
import { Link } from 'react-router';
import styles from './SiteHeader.module.css';

export function SiteHeader({ date, backTo }: { date?: string; backTo?: string }) {
  return (
    <header className={styles.bar}>
      <Container size="xl" className={styles.nav}>
        <div className={styles.brand}>
          <svg width="41" height="32" viewBox="0 0 41 32" aria-hidden="true">
            <path fill="#1557db" d="M0 18 13 2h23l-5 6H16l-3 4h14l-5 6z"/>
            <path fill="#08b8d8" d="M0 21h24l12-15h5L26 27H5z"/>
          </svg>
          BOAT RACE
        </div>
        {backTo && <Link to={backTo}><IconChevronLeft size={17} />開催一覧へ戻る</Link>}
        {date && <Link to={`/paper?start_date=${date}&end_date=${date}`}>
          <IconHistory size={19} /> 仮想購入履歴
        </Link>}
      </Container>
    </header>
  );
}
