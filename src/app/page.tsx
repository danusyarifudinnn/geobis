"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBag, Users, ShieldCheck,
  Compass, MapPin, CreditCard, HeartHandshake, ArrowRight, Star, Quote
} from "lucide-react";

// --- ANIMATION VARIANTS ---
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } }
};

// --- COMPONENTS ---

const DecorativeArtifact = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden pattern-opacity-5">
    <div className="absolute top-0 left-0 w-full h-full opacity-[0.03]"
      style={{ backgroundImage: `radial-gradient(var(--color-sogan) 1px, transparent 1px)`, backgroundSize: '60px 60px' }} />
    <motion.div
      initial={{ height: 0 }}
      animate={{ height: "15rem" }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="absolute top-[10%] left-[5%] w-[1px] bg-gradient-to-b from-sogan/40 to-transparent"
    />
    <motion.div
      initial={{ height: 0 }}
      animate={{ height: "15rem" }}
      transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
      className="absolute bottom-[10%] right-[5%] w-[1px] bg-gradient-to-t from-sogan/40 to-transparent"
    />
  </div>
);

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  index: number;
}

const FeatureCard = ({ icon: Icon, title, description, index }: FeatureCardProps) => (
  <motion.div
    variants={fadeInUp}
    initial="initial"
    whileInView="animate"
    viewport={{ once: true }}
    className="group p-12 border-r border-b border-sogan/20 relative overflow-hidden bg-canvas transition-colors duration-500 hover:bg-sogan/5"
  >
    <div className="absolute top-0 left-0 w-1 h-0 bg-bata group-hover:h-full transition-all duration-700" />
    <div className="mb-10 text-sogan transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
      <Icon size={32} strokeWidth={1} />
    </div>
    <h3 className="font-serif text-2xl text-indigo mb-5 tracking-tight uppercase">{title}</h3>
    <p className="text-sm text-indigo/60 leading-relaxed font-light">{description}</p>
  </motion.div>
);

const partnerLogos = [
  { name: "Mayar", src: "https://framerusercontent.com/assets/0aaSOxupKAsVA4ou30WbxLvSQo0.png" },
  { name: "Kemenkop", src: "data:image/png;base64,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" },
  { name: "Mandiri", src: "data:image/png;base64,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" },
  { name: "J&T", src: "data:image/png;base64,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" },
  { name: "Telkom", src: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxASEBAREBAWFRAVGBYWEhcQEhUQFxcSFhYWFhgXGBUYHSggGR0nHRUVIjEhJSkwLi4uGB8zODMuOCgtLisBCgoKDg0OGxAQGy0lHyU1Ly0vKy0tLS8tLS8tLy01Ky0uLy0tLS0vLTcyLS0tLS0uLS0tLS0tLSstLS8tLi0tLf/AABEIAOEA4QMBEQACEQEDEQH/xAAcAAEAAgMBAQEAAAAAAAAAAAAABgcBBAUDAgj/xABDEAABAwICBwQGBwYFBQAAAAABAAIDBBEFIQYSMUFRYYEHInGREyMyUqGxQmJygpLB0RQzU3OywiRjorPwJURUg+H/xAAbAQEAAgMBAQAAAAAAAAAAAAAABAUBAwYCB//EADYRAQACAQIDBAgFBAIDAAAAAAABAgMEEQUhMRJBUWEGcYGRobHB0RMiMuHwFEJi8TNDUnKS/9oADAMBAAIRAxEAPwC8UBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBBzcbxynpI/STv1QcmgDWc48Gt3rxe9aRvZI02ky6m/YxRv9PW5mAaa0lXL6JmuyQ3LRK0DWtmbEEi9s7Lxjz0vO0Jer4TqNLTt32mPLu9aSrcrBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBB41VQ2NjnvOqxoLnE7mgXJWJnbm9Vra1orWOc8lE6SY0+sqHzOuG7Imn6EY2DxO08+iqsuSb23fQtBo66TDFI69Znxn9u793xo5MWVlI4bfTRDo54afgSmKdrw9cQr29LkifCfhHJfwVs+csoCAgIMXQZQEBAQEBAQEBAQEBAQEBAQR3SbS+noi1jw58rs9SO1w33nEkAfmtWTNWnVY6HhmbV7zXaIjvl1cHxOOphZNEbsdxyIIyLSNxBXutotG8ImowXwZJx36w3V6aRBAO1XGdSJlKw96XvSW3RNOQ6u+DSouqybV7Pi6H0f0n4mSc9o5V6eufsq9V7sHS0Zi1q2kb/nRn8Lg78lsxRveEPiFuzpMk/4z8eX1X4FbPnTKAg8qidsbXPe4NY0Euc42AA3klYmdur1Wtr2itY3mVa6S9or3Ex0Q1W7DK8XJ+w07BzPkFDyaruo6jQ8AjaL6n/5j6z9veidNpPWxSib9pkcQblr5HOY4b2lpNgDyGSj1y3i2+65ycM0uTH+H2IjziOcee/VfETrgHjmrV88faAgICAgICAgICAgICAg08Xr2U8Mk0nssaXG2/gBzJsOq82tFYmZbcGG2bJXHXrMqDxCtfPLJNIbveS53LgByAsB4KptabW3l9HwYKYMcY6dIWD2Q1h1aqAnIFkjfvAtdb8DfNTNJblMOZ9JMP5qZPHePdz+qx1Mcy+JXhoJJsALkncBtKMxEzO0KD0hxQ1VTNOfZcbMB3RjJo8s/ElVOW/btMvouh0sabBXH39/rnr9nPWtLSLs8p9fEqfgzXefAMcB8XBb9NG+RVcbv2dFbz2j4/su1WbgxBq4jXxQRvlleGxtFyT8gN5PBYtaKxvLZhw3zXilI3mVNaW6VS1r7C7Kdp7kd9v1n22nlsHxVZmzTk5dzueG8Lx6Svannee/w8oR9aVpLp6M4Yamrhht3S4Ok/ltzdfxGXiQtmGnbvEIfENRGn01r9/SPXPT7+xfYCtnzplAQEBAQEBAQEBAQEBAKCu+1rEyI4KYH2yZH/Zbk0H7xJ+6omrty7LpPRzTdrJbNPdyj1z+3zVooDrUz7KJbVsjfehd5tez9SpWkn88woPSKu+nrbwt9JW4rBxqHdpmL+hpDE09+clnhHtefKzfvKPqb9mm3iueB6X8bUxeeleft7vv7FQqtdwIJv2S016qaS3sRhvWRwPyjKl6OOcy570jybYaU8Z390futhT3HtbEa6OCJ8srg2Nou4n5AbyeCxa0VjeWzFivlvFKRvMqU0r0lkrZbm7YWn1UfD6zuLj8Ng3k1mbLOSfJ3nDeHU0lPG09Z+keXz73EWlYiC1+zHATDAamQWlmA1b7Ww7W/i2+GqrHTY+zXeesuK47rfxs34VJ/LX59/u6JwpKjEBAQEBAQEBAQEBAQEGCgpTtDq/SYjPwjDIx0aHH/AFOcqzUW3yT5O74Ji/D0dZ8d5+O3yhHFoWyU9mcgGIs+tHI3rYO/tKkaX/kU3Ho30c+Ux9VyOdZWTh1H6a41+11b3tN4mdyLm0E3d1Nz4WVXnydu/Lo7/hWj/ptPEW/VPOfpHscJaVkILP7IoLQVMls3SBvRjAfm8qfpI/LMuP8ASO++alfCPnM/ZOquqZEx0kjg1jQS4uNgAFKmYiN5UFKWvaK1jeZUtpjpO+tlsLtp2H1bTkSffcOPLcOqrc+btzy6O74Xw2ukpvPO89Z8PKEfWhaCCRaD6PftlQNcf4eOzpeDuEfXfyB4hb8GLt259IVXF9f/AEuHas/nt08vP+d662NsLKzcG+kBAQEBAQEBAQEBAQEBBgoPz9jspfV1Tjvml8hI4D4WVRkne8vpGir2dNjj/GPk0l4SW3g9e6nqIZ2i5jcDbi3Y4dWkhe6X7Fosj6rBGow2xT3x8e5MdLtPRPEYaVr2teLSvfZp1TtY0AnbsJ8uKk5tTvXaqj4bwO2LJ+JnmOXSI+c/ZAgobpGUBBYXZ3pJS09LMyolEbhIXgG5LmlrR3QM3G7TkFN0+WtabTLluNcP1GfURbFWZiY29W3i4OmOlkla7UaCymabtbvcR9J/5Dd4rTmzzflHRZcM4VTSR27c7z3+HlH3RpaFvuyg9aWmfLIyKNutI8hrRxJ+Q3k7gCs1ibTEQ15ctMVJvfpC9dG8FZSU7IWZkZvdvc87Xf8ANwCtsdIpXaHzzWaq+pzTkt7PKPB1V7RRBi6BrBABQZQEBAQEBAQEBAQYKD89YoP8RUfzZf8Accqe/wCqX0vTc8FP/WPlDULxsuL+K8tz1FO/cx3Rrj+Sz2Z8Hj8XHHKbR74ebzY2dkeeSPcbTzjmysAgIMIMoCAgsvsswCzDWSDvPu2EHczY5/Uiw5Dmp+lx7R2pclx/W9q/9PSeUc59fdHs+awwpbmxxsgieOafUcF2xn08g3REaoPOTZ5XK0ZNRSvLvW+k4Lqc/wCa0dmPGfpHVBMV09rprhjxCzhCM7c3nPqLKJfU3npydFp+BaXFG9o7U+f2j90cmqJHm75HvPF73PPmStHanxWlcOOsbVrEeqIWR2TV87xURyOc6JmoWFxLtVzta7QTusAbbuqnaW1piYlyvpDgxY70tSIiZ3328ttlhqW5wQEBAQEBAQEGCUEWxzTimhuyP10g3MNmA83/AKXQamj2ilDPGKuSL0kkxdI4SOLmtc97i5oaLAgG4zvsWmNPj332WduL6ucdccW2iIiOXlHildLQQxi0UTGDgxjWfILbFYjpCvvlved7zM+uWzZZeHxLC1ws5oI4OAPzTqzEzHOJcPENDKCa96ZrXe9D6o3+7keoWq2GlusJ+Diurw/pvPqnn80Mxvs1lZd1JJ6Qe5JZj+jh3XdbKNfST/bK90vpFW07Z67ecdPd/tB6iB8byyRhY9vtNeC0joVEmJjlLoceSmSvbpO8eMPNYexAQbGG0ZmmhhBsZHtZfgCbE9Bcr1SvatFWnUZow4rZJ7omfs/QNNC2NjGMADGgNaBua0WAVxEbQ+bWta9ptbrKM6RadUtNdjD6aYfRjI1Wn679g8Bc8loyZ605dZWmi4Pn1G1p/LXxn6R3/CFa49pRV1ZIlk1Yv4cfdZbnvd18goOTNe/V1ej4Zp9LzrG9vGec+zuj5+bjLUsBB70NHJNIyKFutI42aB8STuA3leq1m07Q1Zs1MOOcmSdoheGi2Bso6dsTc3e1I61taQ2ufDIAcgFaY8cUrtD59rtZbVZpyW9keEOwtiIICAgICAgIPCurI4Y3SSuDWNFyT/zM8kFV6T6XS1RLIyY6f3QbOeOLyN31Rl4oyjVkFpdmlXrUZZvje4dHd8fFzvJGEtugygxdBkIFkHI0g0ep6yPUmZ3h7D22D2eB4cjkV4vjreNpS9Jrc2lv2sc+uO6VO6SaPTUUmpJmx37uRo7rhw5O4j5qty4pxzzdxoNfj1lN68pjrHh+3m5K1Jwg9Ked8b2yRu1XsIc0jaHDYVmJmJ3h4yY65KzS0bxPKXTxLSiuqBqy1Diz3WWjB8dQC/gVsvmvblMoeDhmlwz2qUjfxnn83HAWpPZQEG3hWGTVMoigZrPO3cGj3nHcF7pSbztDRqdTj01O3knaPn5R5rk0T0Xioo8u/M4eskIzP1Wjc3l5qyxYoxxycLxDiOTWX3nlWOkfzvSBbVeICAgICAgIPiWQNBc42aASScgANpKCodLtInVctmkinYfVt2XOzXI4ndwHVGXBQbWGYbNUP9HAwudv3Bo4uccgEEsrsJq8Lo5JoZwZHOjEtmBwazMAt1tp1nDMjYdi057WrTeqy4Tgw59RGPNHKY5c9ufmhFTjdXIbyVUx/wDa5o/CCAPJV05L26y7THodNjjauOPd9+bXZXTg3E8oPKV4/NY7VvFsnT4Z60j3Q6+H6ZYhCRaoL2+7P60H7x73xWyuoyV70LNwfSZY/TtP+PL4dPgnejnaHBMRHUN9BKcgSbxuP2vonkfNS8eprblPJzuu4HmwR2sc9qvxj2fWE1BUlRsoNHGMLiqYXwzNuxw6g7nNO4jivNqxaNpbtPnvgyRkxztMKOx7CJKSd8Em7Njtz2HY4eRuNxBVVkxzS20voOj1lNVijJX2x4T4OevCUICAgIO5ozovPWuu0akINnyOGXMNH0j8BvW7FhnJ6ldxDimLRxtPO3dX7+EfFcGBYJBSRCOBthtcTm5zuLjvPy3KxpSKRtDiNVq8upv28k7/ACj1OmvaMICAgICAgICCDdpeMljG0rD3pO9Lb+HfJvUg9BzQVyjLoYFhElVM2KPIbXuOxrBtP6BBcOEYVFTRiOFtmjadpcfecd5Rh6YlRsmikheO49rmnwIt5rFq9qJiWzFltivF69Y5qArqR8MskMg78bi13iN/gRY9VUWr2Z2fSMGWubHXJXpMb/z5PFeW0QYIQTvQDTB0bmUtS68TjqxPcbljjsaT7p3cPDZM0+faezZzfGeFRes58Mc46xHf5x5+K1AVOckyginaJgX7TSl7B66G72cS36bOoF/EBaNRj7dd++FtwfW/02fa0/ltyn6T/O5TQKrHdsoCB89gtvJ3BCeUbynuiXZ859pq0FrNrYdjnfzD9EfVGfG2xTMWm77+5zXEeOxXfHp+v/l9vus2CBrGtYxoa1os0NFgANwCnRG3RylrTad5neXqjAgICAgICAgIMFBSGPYgaipmmvk5x1fsDJvwARloILb0FwgQUrXEetls9532PsN6A+ZKMJIgFBW3apgPs1sbdlmT24bGP/tPiOCharH/AHx7XT+j+t2mdNbv519ffH19auVCdUICDBCC6Oz3GTU0jdc3liPo3k7TYAtd1aR1BVpgydurguL6ONNqJ7P6bc4+se9KFuVbBCChdKcO/Z6yohAs0O1mfYf3mgeF7dFVZq9m8w+icO1H4+lpeeu20+uOX7uWtSa2MPoZZ5GxQsL5HbANw3kncOZXqtZtO0NWfPjwUm+Sdo/nx8ltaI6FQ0lpJLSVPvEd1nJgP9W3w2KxxYIpG89XFcQ4vk1U9mvKnh4+v7JYAt6oZQEBAQEBAQEBAQc7SKoMdJUPG1sb7eOqQPiQgpABGWzhtP6SaGM7HvY0+DnAH5oL2ARhlAQeVVA2RjmPaHMcC1wOYLTkQViY35PVb2paLVnaYUdpZgD6KoMZuYnXMLjvbwP1hcA9DvVXlxTjnyd/w3X11eLtf3RymP54uMtSwEBBN+yWqLauaLdJFrdY3AD4SHyUvST+aYc96R4t8FMnhO3v/wBLYU9x4gqjtapg2qgk9+Mg+Mbv0eFB1kfmiXX+jmSZw3p4THxj9kNoqV8sjIoxd73BrRszPHkNp5AqLWs2naF7my1w45yX6RzXdovo5FRRajO9I6xlkIzc7hyaNw/NWmLHGONocBr9fk1eTtW6R0jw/fxdsLYhCAgICAgICAgICAg4em5/6fU290f1tQU4jLoaOvArKUn+LH/UAgu9GBAQEHL0hwWKrhdDKMtrHD2mPGxw/TeF4yUi8bSk6TV5NLljJT2x3THhKkcawmalmMMwsRm1w9l7feaeHyVXkpNJ2l3+k1ePVY4vj9sd8T4T9GkvCSIJb2WsJxC43QyE/ijH5qTpf+T2KP0hnbSRH+UfKVwhWLimUFa9sAF6Pj67y9V/8ULWdzqPRvrk9n1QnAMTNLUxVAbrahN27LtLS02O42Ki479i0WX+t039Tgti32371uYbpvh8oHrxG7e2f1RB8T3T0Ksq56W73FZuD6zFPOkz6ufy5u1FiEL82TMcPqva75FbItE9EG2LJX9VZj2S2GyA7DfwzWWvaWboMoCAgICAgICAg5ek8BfR1LRtMbyPEC4+IQUmEZfTHlpDm5OaQR4jMIL1w2sbNDHK32XtDhyuMx0OSMNlAQEBBy9IMDhq4jHM3mxw9pjuLT+WwrxekXjaUnSazLpcnbxz647p9am9I9G6iifaQa0ZPckaO67kfddyPS6rcmG2OefR3Oh4jh1dfy8rd8d/s8Y/kuOtSesjsiw82qKgjI2iZl7veeQeFy0fdKnaSnWzlfSPPE2piju5z7eny+KyFMcwIKr7XJwaimjvmyN7j99wA/2yoOrnnEOt9HKTGK9/GYj3f7QRQ3SMIMGMcB5JszEzHRlotsy8Mll5mInq6mHaQ1kBBiqH2H0XuMjTyLXXHkvdMt696Hn4dps8bXpHrjlPwWxobpQ2tjdcBs7LekaNmexzeRsfBWGHNGSPNxvEuHW0d476z0n6etJFuVogICAgICAgw5oIIOw7fBBReK0RgnlhP0HEC+9v0T1Fj1QaqMp12cY8Gn9klNgSTCT7xzLOu0c78QjCxUBAQEBB41NMyRrmSNDmOFnNcA4EcwViYier1S9qWi1Z2lWmmOgsMLHTwTCOO4uyW7hcm3ccLuP2TfxCiZNLE86uk0npDasdnUV3845T7e5N9FTStpo4qWRr2MaAbHvXOZLm7QSSTmN6lUrFa7Q5/UZ7Z8tst+su0vTSwSgovTTERUV1Q8G7A70bPsx93yLtY9VV57dq8voHCsE4dJWs9Z5z7f22cVaViICAgxwG85ADMk8AN6yctt5Wj2Z6OTQekqJ2ljnt1GMOTg24cXOG4kgWG3zU/TYpr+aXHcc4hjz9nFj5xHOZ8/L6p+pTnxAQEBAQEBAQV72m4Obsq2DLJktv9Dv7fwoIEjIOI2jZbLNBYeiunLSGw1jrOGTZTsd9vgeezwRhOmPBAIIIOYIzBHig+kBAQczGsdgpW60z8/osGb3eDfzOSCqdIsflrJNZ/djb+7YDk0cTxdzRly4pHNcHMcWuGwtJaR4EZoJFh+m9bFYOeJW/5rbn8QsfO6CSYfpVUVzJoaeAMqNQ6r3SXjaTlc924OeQzzHivNt9p2bcE44yVnL+nfnshk+gOJM2Qtfb+HKw/wBRCr502R2lOO6K3W0x64n6btU6IYiP+zf5xn5OXn8DJ4N0cW0U/wDZHun7DdD8SOyjf1dGPm5PwMngxPF9FH/ZHun7N+m7PMRdtZGz+ZKD/QHL1GlyT1R78f0dekzPs+8w7uH9l4uDUVJI92Fgb/qdf5LdXSR3yrs3pJaeWLHEeud/smGDaNUlLnDCA733d9/43ZjwGSkVxUr0hS6nX6jUf8lpmPDu9zr2WxDZQEBAQEBAQEBB41dMyRjo3i7HAhwO8FBTWkeCPpJjG7NhuYn+839RvH6oOWjIg6GF43U0/wC5mc1vunvM/CcvJGEjpu0WoA9ZBG/m0uj/AFQe7+0l+6laDzlJ/tCDlV+nNbICGubEP8puf4nXPlZBHJZHOJc9xc47S4lxPiTtRl8oCD7ghfI9rI2lz3GzQNpJQXForgTaSAMyMru9K4b3cByGwdTvRh2bIFkCyDNkBAQEBAQEBAQEBAQEBBo4xhUVTEYpW3BzBG1rtzmncUFS6Q6PTUj7PGtET3JGjunkfdPLyug5CMiAgICAgIPaho5ZpBHEwvedgHDiTuHMoLV0S0WZSN132fUOHeduaPdZ+u9GEkQEBAQEBAQEBAQEBAQEBAQEBAQec0LXtLXtDmkWIcAQRzBQQnG+z1jrupH6h9yS5Z0dtb1v0QQzEcAq4L+lgeAPpNGu38TbgdUHMBRllBi6DYoqKaY2hie8/UaXDqRkOqMJZg/Z9M8h1S8RN91hD3nr7Lfign2FYRBTM1IYw0bztc48XOOZQbyAgICAgICAgICAgICAgICAgICAgICAg06rCqeT95BG88XxtcfMhBpnRah/8WP8Nvkg9oMAo2G7aaIHj6NpPmQg6LWgZAWHLJBlAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEH/9k=" }
];

export default function Home() {
  const [latestProducts, setLatestProducts] = React.useState<any[]>([]);
  const [partnerCount, setPartnerCount] = React.useState<string>("500+");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/stats/home');
        const data = await res.json();
        if (data.success) {
          setLatestProducts(data.latestProducts);
          setPartnerCount(`${data.partnerCount}+`);
        }
      } catch (err) {
        console.error('[Home] Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statsList = [
    { value: partnerCount, label: "UMKM Terdaftar" },
    { value: "38", label: "Provinsi Jangkauan" },
    { value: "100%", label: "Transaksi Aman via Mayar" },
    { value: "24/7", label: "Dukungan Bisnis" }
  ];

  return (
    <div className="relative w-full bg-canvas text-indigo font-sans selection:bg-sogan/30 overflow-x-hidden">

      {/* Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* SECTION 1: HERO */}
      <section className="relative w-full min-h-screen flex flex-col justify-center px-6 md:px-20 py-20 bg-canvas pattern-opacity-5">
        <DecorativeArtifact />

        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="relative z-10 max-w-7xl mx-auto w-full"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-4 mb-12 mt-20 md:mt-0">
            <span className="text-[10px] font-bold tracking-[0.5em] uppercase text-bata">Volume 02 — Digitalisasi UMKM</span>
            <div className="h-[1px] w-24 bg-bata/30" />
          </motion.div>

          <h1 className="font-serif text-6xl md:text-8xl leading-[0.95] tracking-[-0.04em] text-indigo mb-16 italic">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Gerbang Ekonomi
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="block not-italic ml-[5%] md:ml-[15%]"
              >
                Digital Nusantara
              </motion.span>
            </span>
          </h1>

          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-12 border-t border-sogan/10 pt-12">
            <motion.p variants={fadeInUp} className="text-lg md:text-2xl max-w-lg font-light text-indigo/60 italic leading-snug pl-4 border-l-2 border-emerald">
              "Membangun ekosistem yang memberdayakan UMKM lokal dan menghubungkan produk autentik Nusantara langsung ke tangan Anda."
            </motion.p>

            <motion.div variants={fadeInUp}>
              <Link href="/explore" className="group flex items-center gap-6 p-2 pr-10 border border-indigo/10 rounded-full hover:bg-emerald hover:text-canvas transition-all duration-700 shadow-sm bg-canvas">
                <div className="w-16 h-16 rounded-full bg-bata flex items-center justify-center text-canvas group-hover:rotate-[360deg] transition-transform duration-1000 shadow-md">
                  <Compass size={28} />
                </div>
                <span className="text-xs font-bold tracking-[0.3em] uppercase">Mulai Belanja</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* SECTION 1.5: FEATURED PRODUCTS SCROLL */}
      <section className="w-full py-20 bg-canvas border-t border-sogan/10 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12 mb-10 flex justify-between items-end">
          <div>
            <span className="text-[10px] font-bold tracking-[0.4em] text-sogan uppercase mb-2 block">Koleksi Terbaru</span>
            <h2 className="font-serif text-4xl md:text-5xl text-indigo italic">Produk Terbaru Hari Ini</h2>
          </div>
          <Link href="/explore" className="text-xs font-bold tracking-widest text-bata hover:text-emerald transition-colors uppercase flex items-center gap-2">
            Lihat Semua <ArrowRight size={14} />
          </Link>
        </div>

        {/* Horizontal Scroll Container */}
        <div className="flex gap-6 px-6 md:px-12 pb-8 overflow-x-auto snap-x snap-mandatory hide-scrollbar relative z-10 w-full" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {loading ? (
            // Skeleton / Loading state
            [1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="snap-start shrink-0 w-[280px] md:w-[320px] bg-white rounded-2xl overflow-hidden border border-indigo/5 animate-pulse">
                <div className="aspect-square bg-indigo/5" />
                <div className="p-6 space-y-4">
                  <div className="h-2 w-20 bg-indigo/10 rounded" />
                  <div className="h-4 w-40 bg-indigo/10 rounded" />
                  <div className="h-10 w-full bg-indigo/10 rounded-xl" />
                </div>
              </div>
            ))
          ) : latestProducts.length > 0 ? (
            latestProducts.map((product) => (
              <motion.div
                key={product.id}
                whileHover={{ y: -10 }}
                className="snap-start shrink-0 w-[280px] md:w-[320px] bg-white rounded-2xl overflow-hidden border border-indigo/5 shadow-sm hover:shadow-xl transition-all duration-500 group"
              >
                <div className="aspect-square overflow-hidden bg-indigo/5 p-4">
                  <img
                    src={product.image_url || "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80"}
                    alt={product.name}
                    className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sogan mb-2 block truncate">{product.store_name || "UMKM Nusantara"}</span>
                  <h3 className="font-serif text-xl text-indigo mb-4 truncate">{product.name}</h3>
                  <div className="flex justify-between items-center bg-indigo/5 px-4 py-3 rounded-xl border border-indigo/10">
                    <span className="font-bold text-bata">Rp {new Intl.NumberFormat('id-ID').format(product.price)}</span>
                    <ShoppingBag size={16} className="text-indigo/50" />
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="w-full py-10 text-center">
              <p className="text-indigo/40 italic font-light">Belum ada produk terbaru hari ini.</p>
            </div>
          )}
          {/* Spacer for last item */}
          <div className="snap-start shrink-0 w-6"></div>
        </div>
      </section>

      {/* SECTION 2: MENGAPA MEMILIH GEOBIS */}
      <section className="w-full bg-canvas border-t border-sogan/10 relative z-20 py-24">
        <div className="text-center mb-16">
          <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase block mb-4">Nilai Inti</span>
          <h2 className="font-serif text-4xl md:text-5xl text-indigo italic">Mengapa Memilih GeoBis?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 max-w-7xl mx-auto border-t border-sogan/20">
          <FeatureCard
            icon={ShieldCheck}
            title="Aman & Terpercaya"
            description="Semua mitra dan transaksi diverifikasi. Keamanan data dan privasi pengguna adalah prioritas utama platform kami."
            index={1}
          />
          <FeatureCard
            icon={Users}
            title="Dampak Ekonomi Lokal"
            description="Setiap transaksi memberdayakan pengusaha lokal dan berkontribusi langsung pada perputaran ekonomi daerah."
            index={2}
          />
          <FeatureCard
            icon={CreditCard}
            title="Integrasi Pembayaran Instan"
            description="Didukung oleh Mayar.id, checkout lebih cepat dan mudah dengan berbagai metode pembayaran yang tersedia."
            index={3}
          />
        </div>
      </section>

      {/* SECTION 2.2: MITRA STRATEGIS */}
      <section className="py-20 bg-canvas relative border-t border-sogan/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-[10px] font-bold tracking-[0.4em] text-sogan uppercase">Didukung Oleh</span>
            <h2 className="font-serif text-4xl md:text-5xl text-indigo italic mt-2">Mitra Strategis</h2>
          </div>

          {/* Logo Marquee */}
          <div className="flex overflow-hidden relative w-full mt-10" style={{ maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)", WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)" }}>
            <motion.div
              className="flex items-center w-max"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ ease: "linear", duration: 30, repeat: Infinity }}
            >
              {[...partnerLogos, ...partnerLogos].map((logo, idx) => (
                <img
                  key={idx}
                  src={logo.src}
                  alt={logo.name}
                  className="h-10 w-auto object-contain opacity-50 grayscale transition-all duration-500 hover:grayscale-0 hover:opacity-100 cursor-pointer mx-12"
                />
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2.3: TESTIMONI TOKOH */}
      <section className="py-24 bg-canvas relative border-t border-sogan/10 overflow-hidden">
        <div className="absolute inset-0 bg-indigo/5 pattern-opacity-5" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-indigo italic">Apa Kata Mereka?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                quote: "Inisiatif digitalisasi seperti GeoBis membuka pintu bagi UMKM di daerah terpencil untuk mengakses pasar nasional. Ini lompatan besar bagi ekonomi kita.",
                author: "Dr. Haryanto T.",
                role: "Pakar Ekonomi Digital"
              },
              {
                quote: "Platform yang sangat dibutuhkan. Integrasi dari katalog provinsi ke sistem pembayaran instan Mayar benar-benar mempermudah rantai distribusi produk pengrajin lokal.",
                author: "Siti Rahmawati",
                role: "Ketua Asosiasi Pengrajin Daerah"
              }
            ].map((testi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.2 }}
                className="bg-white p-10 rounded-3xl border border-indigo/10 relative shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="absolute top-8 left-8 text-sogan/20"><Quote size={60} /></div>
                <div className="relative z-10">
                  <div className="flex gap-1 text-sogan mb-6">
                    {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="currentColor" />)}
                  </div>
                  <p className="text-lg text-indigo italic mb-8 font-serif leading-relaxed">"{testi.quote}"</p>
                  <div className="flex items-center gap-4 border-t border-sogan/20 pt-6">
                    <div className="w-12 h-12 rounded-full bg-indigo/10 flex items-center justify-center text-indigo font-bold font-serif">{testi.author[0]}</div>
                    <div>
                      <h4 className="font-bold text-indigo text-sm uppercase tracking-widest">{testi.author}</h4>
                      <p className="text-xs text-indigo/60">{testi.role}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2.5: GEOBIS IN NUMBERS (STATS) */}
      <section className="py-24 bg-canvas relative border-t border-sogan/10 overflow-hidden">
        <div className="absolute inset-0 bg-indigo/5 pattern-opacity-5" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center divide-x divide-indigo/10">
            {statsList.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: idx * 0.1 }}
                className="flex flex-col items-center justify-center p-4"
              >
                <div className="font-serif text-5xl md:text-7xl text-indigo mb-4 tracking-tighter italic">
                  {stat.value}
                </div>
                <div className="text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase text-bata">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2.75: CARA KERJA */}
      <section className="py-32 bg-canvas relative border-t border-sogan/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-20">
            <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase block mb-4">Proses Sederhana</span>
            <h2 className="font-serif text-4xl md:text-5xl text-indigo italic">Cara Kerja GeoBis</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-[1px] bg-indigo/10 -translate-y-1/2 z-0" />

            {[
              { icon: MapPin, step: "01", title: "Pilih Daerah", desc: "Eksplorasi peta interaktif 38 provinsi di Nusantara." },
              { icon: ShoppingBag, step: "02", title: "Pilih Produk", desc: "Temukan ratusan produk UMKM autentik pilihan." },
              { icon: CreditCard, step: "03", title: "Bayar via Mayar", desc: "Selesaikan transaksi dalam hitungan detik dengan aman." },
              { icon: HeartHandshake, step: "04", title: "Berkah Bersama", desc: "UMKM tumbuh, dan Anda mendapatkan produk terbaik." }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                className="relative z-10 flex flex-col items-center text-center bg-white p-8 rounded-3xl border border-indigo/5 shadow-sm hover:shadow-xl transition-shadow group"
              >
                <div className="w-16 h-16 rounded-full bg-indigo text-white flex items-center justify-center mb-6 group-hover:bg-bata group-hover:scale-110 transition-all duration-500 shadow-lg">
                  <item.icon size={24} />
                </div>
                <span className="text-[10px] font-black tracking-widest text-sogan mb-2 opacity-50">LANGKAH {item.step}</span>
                <h3 className="font-serif text-2xl text-indigo mb-3 italic">{item.title}</h3>
                <p className="text-sm font-light text-indigo/60 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: THE MANIFESTO */}
      <section className="py-52 bg-indigo text-canvas relative overflow-hidden pattern-opacity-5">
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <motion.h2
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="font-serif text-4xl md:text-6xl leading-[1.1] font-light text-center"
          >
            UMKM adalah <span className="text-sogan italic font-medium">detak jantung</span> ekonomi, menjahit pesona budaya dalam setiap <span className="underline decoration-emerald/40 underline-offset-[16px]">karya Nusantara</span>.
          </motion.h2>
        </div>
        {/* Background Large Text */}
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 font-serif italic text-[20vw] opacity-[0.02] whitespace-nowrap pointer-events-none">
          Karya Bangsa
        </div>
      </section>

      {/* SECTION 4: FINAL CALL TO ACTION */}
      <section className="relative w-full bg-[#0F0F0F] py-60 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo/50 to-transparent opacity-30" />
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10"
        >
          <h2 className="font-serif text-6xl md:text-9xl text-canvas font-light mb-20 tracking-tighter">
            Mulai <span className="italic text-bata">Bisnismu</span>.
          </h2>
          <Link href="/explore" className="relative inline-block px-16 py-8 bg-bata text-canvas font-bold text-xs tracking-[0.5em] uppercase hover:bg-emerald hover:text-white transition-all duration-500 rounded-sm shadow-2xl">
            Eksplorasi Bisnis
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
