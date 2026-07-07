import type { StructureResolver } from 'sanity/structure'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'

// Three separate orderable rails — one per portfolio group — so dragging
// order within "Owned Products" never touches order in "Client Work" etc.
// Each writes to the same `orderRank` field, scoped by the `group` filter.
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Projects')
        .child(
          S.list()
            .title('Projects')
            .items([
              orderableDocumentListDeskItem({
                type: 'project',
                title: 'Owned Products',
                id: 'projects-owned-product',
                filter: 'group == $group',
                params: { group: 'owned-product' },
                S,
                context,
              }),
              orderableDocumentListDeskItem({
                type: 'project',
                title: 'Client Work',
                id: 'projects-client-work',
                filter: 'group == $group',
                params: { group: 'client-work' },
                S,
                context,
              }),
              orderableDocumentListDeskItem({
                type: 'project',
                title: 'Open Source Contributions',
                id: 'projects-open-source',
                filter: 'group == $group',
                params: { group: 'open-source' },
                S,
                context,
              }),
            ])
        ),
      S.divider(),
      S.listItem()
        .title('Categories')
        .child(S.documentTypeList('category').title('Categories')),
      S.listItem()
        .title('Ecosystems')
        .child(S.documentTypeList('ecosystem').title('Ecosystems')),
      S.listItem()
        .title('Roles')
        .child(S.documentTypeList('role').title('Roles')),
      S.divider(),
      // Fall back to default list for anything else (e.g. singletons, pages)
      ...S.documentTypeListItems().filter(
        (item) => !['project', 'category', 'ecosystem', 'role'].includes(item.getId() ?? '')
      ),
    ])
