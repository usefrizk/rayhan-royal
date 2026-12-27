import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import Ornament from '../components/Ornament'
import ReviewsSection from '../components/Reviews'
import Reveal from '../components/Reveal'
import { GridSkeleton } from '../components/Skeletons'
import { asset } from '../lib/asset'
import { useCatalog } from '../lib/catalog'
import { usePageMeta } from '../lib/seo'
import { isWhatsAppReady, waLink } from '../lib/whatsapp'
import { IconArrow, IconWhatsApp } from '../components/icons'

export default function Home() {
  usePageMeta(
    'RAYHAN ROYAL | عطور ومساويك فاخرة',
    'ريحان رويال، عطور شرقية ومساويك مغلّفة مختارة بعناية. اكتشف المجموعة واطلب من الموقع مباشرة.',
  )

  const { products, categories, loading } = useCatalog()
  const featured = (products.filter((item) => item.featured).length > 0
    ? products.filter((item) => item.featured)
    : products
  ).slice(0, 4)

  return (
    <>
      <section className="relative">
        <div className="relative h-[76vh] min-h-[440px] w-full overflow-hidden">
          <img
            src={asset('p-miswak-set.jpg')}
            alt="علبة خشب محفورة مفتوحة فيها مساويك مغلّفة بأطراف ذهبية وقارورة عطر صغيرة"
            width={1024}
            height={1024}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/70 to-ink/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />
          <div className="absolute inset-0 grain" aria-hidden="true" />
          <div className="container-x absolute inset-0 flex flex-col justify-center">
            <div className="max-w-xl animate-fade-up">
              <p className="eyebrow">عطور ومساويك</p>
              <h1 className="mt-5 font-latin text-[30px] leading-[1.08] tracking-[0.12em] text-cream sm:text-[44px] lg:text-[54px]">
                RAYHAN <span className="gold-text">ROYAL</span>
              </h1>
              <p className="mt-3 font-display text-lg text-gold sm:text-xl">ريحان رويال</p>
              <p className="mt-6 max-w-md text-[15px] leading-[1.95] text-taupe">
                عطر يبدأ من أول نظرة، ويبقى بعد ما تمشي، ومسواك جذور مغلّف واحد واحد. مجموعة صغيرة،
                مختارين واحدة واحدة، وكل منتج مكتوب بالتفصيل.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="btn-gold">
                  تسوّق المجموعة
                </Link>
                <Link to="/shop?category=miswak" className="btn-outline">
                  اكتشف المساويك
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div>
          <p className="eyebrow">تسوّق حسب الفئة</p>
          <h2 className="mt-3 font-display text-3xl text-cream sm:text-4xl">اختار من فين تبدأ</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {loading && categories.length === 0
            ? [0, 1].map((key) => (
                <div key={key} className="aspect-[16/10] animate-pulse border border-gold/10 bg-royal/40" />
              ))
            : categories.map((cat, i) => (
                <Reveal key={cat.id} delay={i * 90}>
                  <Link
                    to={`/shop?category=${cat.id}`}
                    className="group relative block overflow-hidden border border-gold/15"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={cat.image}
                        alt={cat.label}
                        width={1400}
                        height={875}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                      <div>
                        <h3 className="font-display text-2xl text-cream">{cat.label}</h3>
                        <p className="mt-1 text-xs text-taupe">{cat.blurb}</p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold/40 text-gold transition group-hover:bg-gold group-hover:text-ink">
                        <IconArrow />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
        </div>
      </section>

      <section className="pb-16 sm:pb-20">
        <div className="container-x flex flex-wrap items-end justify-between gap-4 border-t border-gold/15 pt-12">
          <div>
            <p className="eyebrow">المجموعة</p>
            <h2 className="mt-3 font-display text-3xl text-cream sm:text-4xl">مختارات ريحان</h2>
          </div>
          <Link to="/shop" className="text-[13px] text-gold transition hover:text-cream">
            شوف كل المنتجات ←
          </Link>
        </div>
        <div className="mt-8">
          {loading && products.length === 0 ? (
            <div className="container-x"><GridSkeleton count={4} /></div>
          ) : (
            <div className="grid grid-cols-2 gap-[3px] sm:grid-cols-4">
              {featured.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ReviewsSection />

      <section id="about" className="relative scroll-mt-24 border-y border-gold/10 bg-royal/20 py-16 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-[340px]">
            <div className="absolute inset-0 glow-gold" aria-hidden="true" />
            <img
              src={asset('brand-lockup.png')}
              alt="شعار ريحان رويال"
              width={400}
              height={523}
              className="relative w-full"
            />
          </Reveal>
          <div>
            <p className="eyebrow">عن العلامة</p>
            <h2 className="mt-3 font-display text-3xl text-cream sm:text-4xl">ريحان الملكي</h2>
            <Ornament align="start" className="mt-5" />
            <div className="mt-6 space-y-4 text-[15px] leading-[1.95] text-taupe">
              <p>
                بدأت ريحان رويال من فكرة واحدة: العطر مش رفاهية، هو آخر حاجة الناس تفتكرها عنك. فبدل
                ما نعرض كتالوج كبير، اخترنا مجموعة صغيرة: عطور شرقية ومساويك مغلّفة، وكل واحد فيهم
                ليه سبب واضح إنه موجود.
              </p>
              <p>
                وكل منتج مكتوب بالتفصيل: بداية العطر، قلبه، وقاعدته. عشان تختار وانت عارف بتشتري إيه،
                مش من صورة حلوة بس.
              </p>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { t: 'اختيار قبل الاسم', d: 'بنختار العطر الأول، وبعدها ندوّر على اسم يليق بيه.' },
                { t: 'تفاصيل مكتوبة', d: 'كل ملاحظة في العطر مذكورة، مفيش كلام عام.' },
                { t: 'تأكيد على الموقع', d: 'كل طلب بياخد رقم، والتأكيد بيوصلك على الموقع مش على واتساب.' },
              ].map((item) => (
                <li key={item.t} className="border-t border-gold/20 pt-4">
                  <p className="font-display text-base text-cream">{item.t}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-taupe">{item.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-gold/15 bg-royal/30">
        <div className="absolute inset-0 glow-gold" aria-hidden="true" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #B08D57 0 1px, transparent 1px 18px)',
          }}
        />
        <div className="container-x relative py-20 text-center sm:py-28">
          <p className="eyebrow">القسم الشرقي</p>
          <p className="mx-auto mt-6 max-w-2xl font-display text-2xl leading-[1.7] text-cream sm:text-[32px]">
            العطر مش آخر حاجة بتحطها قبل ما تخرج، هو آخر حاجة الناس بتفتكرها عنك.
          </p>
          <Link to="/shop?category=perfume" className="mt-8 inline-block text-[13px] text-gold transition hover:text-cream">
            شوف العطور ←
          </Link>
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="panel relative overflow-hidden px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 glow-gold" aria-hidden="true" />
          <div className="relative">
            <p className="eyebrow">محتار تختار؟</p>
            <h2 className="mt-4 font-display text-3xl text-cream sm:text-4xl">عندك سؤال قبل ما تطلب؟</h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-taupe">
              {isWhatsAppReady
                ? 'الواتساب للاستفسار بس: بتدور على إيه، عطر للنهار، حاجة للمسا، ولا هدية لحد. أما الطلب والتأكيد فبيتموا على الموقع.'
                : 'الطلب والتأكيد على الموقع. وكل منتج مكتوب بالتفصيل عشان تختار وانت عارف بتشتري إيه.'}
            </p>
            {isWhatsAppReady ? (
              <a
                href={waLink('مرحبًا، عندي استفسار عن منتجات ريحان رويال')}
                target="_blank"
                rel="noreferrer"
                className="btn-gold mt-8"
              >
                <IconWhatsApp className="h-4 w-4" />
                ابدأ محادثة
              </a>
            ) : (
              <Link to="/shop" className="btn-gold mt-8">
                تسوّق المجموعة
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
