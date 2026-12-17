import type { AnchorHTMLAttributes } from 'react'
import { toHash } from './routes'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

const Link = ({ href, ...rest }: Props) => <a href={toHash(href)} {...rest} />
export default Link
