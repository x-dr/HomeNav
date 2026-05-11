import { Button } from 'antd'
import { Link } from 'react-router-dom'
import { PageContainer } from '../../components/layout/PageContainer'
import styles from '../Home/Home.module.css'

export function NotFound() {
  return (
    <PageContainer>
      <section className={styles.page}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>404</p>
          <h1 className={styles.title}>页面不存在</h1>
          <p className={styles.subtitle}>这个入口没有找到，回首页继续导航。</p>
          <Link to="/">
            <Button type="primary">返回首页</Button>
          </Link>
        </div>
      </section>
    </PageContainer>
  )
}
