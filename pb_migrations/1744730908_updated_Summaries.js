/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2158123249")

  // remove field
  collection.fields.removeById("relation1551253744")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2158123249")

  // add field
  collection.fields.addAt(1, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_213045686",
    "hidden": false,
    "id": "relation1551253744",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "File_id",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  return app.save(collection)
})
